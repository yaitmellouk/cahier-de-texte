<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SiteSettingsController;
use App\Http\Controllers\ProfessorController;
use App\Http\Controllers\ModuleController;
use App\Http\Controllers\FieldController;
use App\Http\Controllers\LevelController;
use App\Http\Controllers\GroupController;
use App\Http\Controllers\DiaryEntryController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\DevoirController;
use App\Http\Controllers\LeconController;
use App\Http\Controllers\AnnonceController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\TodoController;
use App\Http\Controllers\QuizController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return Inertia::render('Landing');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        $user = auth()->user();

        if ($user->role === 'admin') {
            return Inertia::render('Dashboard', [
                'stats' => [
                    'totalModules'    => \App\Models\Module::count(),
                    'totalProfessors' => \App\Models\User::where('role', 'professor')->count(),
                    'totalStudents'   => \App\Models\User::where('role', 'student')->count(),
                    'totalFields'     => \App\Models\Field::count(),
                    'totalLevels'     => \App\Models\Level::count(),
                    'totalGroups'     => \App\Models\Group::count(),
                    'totalDevoirs'    => \App\Models\Devoir::count(),
                ]
            ]);
        } elseif ($user->role === 'professor') {
            $todos = \App\Models\Todo::where('user_id', $user->id)
                ->orderBy('is_done')
                ->orderByRaw("CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 ELSE 4 END")
                ->orderBy('due_date')
                ->get();

            $moduleIds = $user->modules()->pluck('modules.id');
            $moduleFieldLevels = $user->modules()
                ->select('modules.field_id', 'modules.level_id')
                ->get()
                ->unique(fn($module) => $module->field_id . '-' . $module->level_id);
            $professorGroupIds = \App\Models\Group::query()
                ->when($moduleFieldLevels->isEmpty(), function ($query) {
                    $query->whereRaw('1 = 0');
                }, function ($query) use ($moduleFieldLevels) {
                    $query->where(function ($q) use ($moduleFieldLevels) {
                        foreach ($moduleFieldLevels as $module) {
                            $q->orWhere(function ($sub) use ($module) {
                                $sub->where('field_id', $module->field_id)
                                    ->where('level_id', $module->level_id);
                            });
                        }
                    });
                })
                ->pluck('id');
            $profDevoirs = \App\Models\Devoir::whereIn('module_id', $moduleIds)
                ->where('user_id', $user->id)
                ->with('module', 'group')
                ->withCount('completions')
                ->orderByDesc('deadline')
                ->limit(5)
                ->get()
                ->map(function ($d) {
                    $d->students_in_group = \App\Models\User::where('group_id', $d->group_id)->where('role', 'student')->count();
                    $d->ungraded_count = $d->completions()->whereNull('graded_at')->count();
                    return $d;
                });

            // Recent quizzes for professor
            $profQuizzes = \App\Models\Quiz::where('user_id', $user->id)
                ->with('module', 'group')
                ->withCount(['questions', 'attempts'])
                ->orderByDesc('created_at')
                ->limit(5)
                ->get()
                ->map(function ($quiz) {
                    $quiz->total_points = $quiz->questions()->sum('points');
                    $quiz->students_in_group = \App\Models\User::where('group_id', $quiz->group_id)->where('role', 'student')->count();
                    return $quiz;
                });

            // Upcoming deadlines (devoirs with future deadlines)
            $upcomingDeadlines = \App\Models\Devoir::where('user_id', $user->id)
                ->where('deadline', '>=', now())
                ->with('module', 'group')
                ->orderBy('deadline')
                ->limit(5)
                ->get();

            return Inertia::render('Professor/Dashboard', [
                'todos'    => $todos,
                'devoirs'  => $profDevoirs,
                'quizzes'  => $profQuizzes,
                'upcoming' => $upcomingDeadlines,
                'stats'    => [
                    'totalModules'  => $user->modules()->count(),
                    'totalDevoirs'  => \App\Models\Devoir::where('user_id', $user->id)->count(),
                    'totalLecons'   => \App\Models\Lecon::where('user_id', $user->id)->count(),
                    'totalQuizzes'  => \App\Models\Quiz::where('user_id', $user->id)->count(),
                    'pendingGrades' => \App\Models\DevoirCompletion::whereHas('devoir', fn($q) => $q->where('user_id', $user->id))->whereNull('graded_at')->count(),
                    'totalStudents' => \App\Models\User::where('role', 'student')
                        ->whereIn('group_id', $professorGroupIds)
                        ->count(),
                ],
            ]);
        } else {
            // student
            return redirect()->route('student.dashboard');
        }
    })->name('dashboard');

    // Student dashboard
    Route::get('/student/dashboard', function () {
        $user = auth()->user();

        if (!$user->isStudent()) {
            abort(403);
        }

        $user->load('group.field', 'group.level');

        // Guard against students with no group assigned
        if (!$user->group_id) {
            return Inertia::render('Student/Dashboard', [
                'student'      => $user,
                'devoirs'      => collect(),
                'recentLecons' => collect(),
                'annonces'     => collect(),
                'quizzes'      => collect(),
                'stats'        => [
                    'totalDevoirs'     => 0,
                    'completedDevoirs' => 0,
                    'pendingDevoirs'   => 0,
                    'totalLecons'      => 0,
                    'totalQuizzes'     => 0,
                    'pendingQuizzes'   => 0,
                    'completedQuizzes' => 0,
                ],
            ]);
        }

        $devoirs = \App\Models\Devoir::where('group_id', $user->group_id)
            ->with('module')
            ->orderBy('deadline')
            ->get()
            ->map(function ($d) use ($user) {
                $d->is_completed   = $d->isCompletedBy($user);
                $d->is_overdue     = $d->deadline->isPast();
                $hours             = now()->diffInHours($d->deadline, false);
                $d->is_approaching = !$d->is_overdue && $hours <= 48;
                $d->is_urgent      = !$d->is_overdue && $hours <= 24;
                return $d;
            });

        $recentLecons = \App\Models\Lecon::where('group_id', $user->group_id)
            ->with('module')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        $annonces = \App\Models\Annonce::where(function ($q) use ($user) {
            $q->where('group_id', $user->group_id)->orWhereNull('group_id');
        })->with('author')->orderByDesc('created_at')->limit(5)->get();

        // All quizzes for student (for accurate counts)
        $allQuizzes = \App\Models\Quiz::where('group_id', $user->group_id)
            ->where('is_published', true)
            ->with('module')
            ->withCount('questions')
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($quiz) use ($user) {
                $attempt = $quiz->attemptBy($user);
                $quiz->my_attempt = $attempt;
                $quiz->total_points = $quiz->questions()->sum('points');
                return $quiz;
            });

        // Recent 5 for widget display
        $quizzes = $allQuizzes->take(5);

        $pendingQuizzes = $allQuizzes->filter(fn($q) => !$q->my_attempt || !$q->my_attempt->completed_at);
        $completedQuizzes = $allQuizzes->filter(fn($q) => $q->my_attempt && $q->my_attempt->completed_at);

        return Inertia::render('Student/Dashboard', [
            'student'      => $user,
            'devoirs'      => $devoirs,
            'recentLecons' => $recentLecons,
            'annonces'     => $annonces,
            'quizzes'      => $quizzes,
            'stats'        => [
                'totalDevoirs'     => $devoirs->count(),
                'completedDevoirs' => $devoirs->where('is_completed', true)->count(),
                'pendingDevoirs'   => $devoirs->where('is_completed', false)->count(),
                'totalLecons'      => \App\Models\Lecon::where('group_id', $user->group_id)->count(),
                'totalQuizzes'     => $allQuizzes->count(),
                'pendingQuizzes'   => $pendingQuizzes->count(),
                'completedQuizzes' => $completedQuizzes->count(),
            ],
        ]);
    })->name('student.dashboard');

    // Professor routes
    Route::get('/professor/modules', [ModuleController::class, 'professorModules'])->name('professor.modules');
    Route::get('/professor/groups', [GroupController::class, 'professorGroups'])->name('professor.groups');

    // Diary entries (professor + admin)
    Route::resource('diary-entries', DiaryEntryController::class);

    // Devoirs (professor creates, student views/completes)
    Route::resource('devoirs', DevoirController::class);
    Route::post('/devoirs/{devoir}/toggle-complete', [DevoirController::class, 'toggleComplete'])->name('devoirs.toggle-complete');
    Route::post('/devoirs/{devoir}/submit', [DevoirController::class, 'submit'])->name('devoirs.submit');
    Route::delete('/devoirs/{devoir}/retract', [DevoirController::class, 'retract'])->name('devoirs.retract');
    Route::post('/devoirs/completions/{completion}/grade', [DevoirController::class, 'grade'])->name('devoirs.grade');
    Route::delete('/attachments/devoir/{attachment}', [DevoirController::class, 'destroyAttachment'])->name('devoirs.attachment.destroy');

    // Leçons
    Route::resource('lecons', LeconController::class);
    Route::delete('/attachments/lecon/{attachment}', [LeconController::class, 'destroyAttachment'])->name('lecons.attachment.destroy');

    // Annonces
    Route::resource('annonces', AnnonceController::class);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');

    // Messages
    Route::get('/messages', [MessageController::class, 'index'])->name('messages.index');
    Route::post('/messages', [MessageController::class, 'store'])->name('messages.store');
    Route::get('/messages/{id}', [MessageController::class, 'show'])->name('messages.show');
    Route::post('/messages/{id}/reply', [MessageController::class, 'reply'])->name('messages.reply');

    // Admin-only routes (protected in controllers)
    Route::resource('professors', ProfessorController::class);
    Route::resource('students', StudentController::class);
    Route::resource('modules', ModuleController::class);
    Route::resource('fields', FieldController::class);
    Route::resource('levels', LevelController::class);
    Route::resource('groups', GroupController::class);

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile/photo', [ProfileController::class, 'updatePhoto'])->name('profile.photo.update');
    Route::delete('/profile/photo', [ProfileController::class, 'deletePhoto'])->name('profile.photo.delete');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Quizzes
    Route::resource('quizzes', QuizController::class);
    Route::get('/quizzes/{quiz}/take', [QuizController::class, 'take'])->name('quizzes.take');
    Route::post('/quizzes/{quiz}/submit', [QuizController::class, 'submit'])->name('quizzes.submit');
    Route::post('/quizzes/parse-pdf', [QuizController::class, 'parsePdf'])->name('quizzes.parse-pdf');

    // Todos (professor dashboard widget)
    Route::post('/todos', [TodoController::class, 'store'])->name('todos.store');
    Route::post('/todos/{todo}/toggle', [TodoController::class, 'toggle'])->name('todos.toggle');
    Route::delete('/todos/{todo}', [TodoController::class, 'destroy'])->name('todos.destroy');

    // Site Settings (admin only)
    Route::get('/settings/site', [SiteSettingsController::class, 'edit'])->name('settings.site');
    Route::post('/settings/site', [SiteSettingsController::class, 'update'])->name('settings.site.update');
    Route::delete('/settings/site/logo', [SiteSettingsController::class, 'deleteLogo'])->name('settings.site.logo.delete');
    Route::delete('/settings/site/favicon', [SiteSettingsController::class, 'deleteFavicon'])->name('settings.site.favicon.delete');
});

Route::get('/landing', function () {
    return Inertia::render('Landing');
})->name('landing');

require __DIR__.'/auth.php';
