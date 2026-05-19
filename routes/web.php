<?php

use App\Http\Controllers\ProfileController;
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
            return redirect()->route('professor.modules');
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

        $devoirs = \App\Models\Devoir::where('group_id', $user->group_id)
            ->with('module')
            ->orderBy('deadline')
            ->get()
            ->map(function ($d) use ($user) {
                $d->is_completed = $d->isCompletedBy($user);
                $d->is_overdue   = $d->deadline->isPast();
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

        return Inertia::render('Student/Dashboard', [
            'student'      => $user,
            'devoirs'      => $devoirs,
            'recentLecons' => $recentLecons,
            'annonces'     => $annonces,
            'stats'        => [
                'totalDevoirs'    => $devoirs->count(),
                'completedDevoirs' => $devoirs->where('is_completed', true)->count(),
                'pendingDevoirs'  => $devoirs->where('is_completed', false)->count(),
                'totalLecons'     => \App\Models\Lecon::where('group_id', $user->group_id)->count(),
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
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::get('/landing', function () {
    return Inertia::render('Landing');
})->name('landing');

require __DIR__.'/auth.php';
