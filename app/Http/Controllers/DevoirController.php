<?php

namespace App\Http\Controllers;

use App\Models\Devoir;
use App\Models\DevoirCompletion;
use App\Models\Module;
use App\Models\Group;
use App\Models\User;
use App\Notifications\NewDevoirNotification;
use App\Notifications\DevoirSubmittedNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DevoirController extends Controller
{
    /**
     * Professor/Admin: list devoirs with completion stats.
     * Student: list devoirs for their group.
     */
    public function index(Request $request)
    {
        $user = auth()->user();

        if ($user->isStudent()) {
            $devoirs = Devoir::where('group_id', $user->group_id)
                ->with(['module', 'professor', 'attachments', 'completions' => function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                }])
                ->orderByDesc('deadline')
                ->get()
                ->map(function ($devoir) use ($user) {
                    $completion            = $devoir->completions->first();
                    $devoir->is_completed  = !is_null($completion);
                    $devoir->my_submission = $completion;
                    $devoir->is_overdue    = $devoir->deadline->isPast();
                    $hours                 = now()->diffInHours($devoir->deadline, false);
                    $devoir->is_approaching = !$devoir->is_overdue && $hours <= 48;
                    return $devoir;
                });

            return Inertia::render('Student/Devoirs', [
                'devoirs'        => $devoirs,
                'completedCount' => $devoirs->where('is_completed', true)->count(),
                'pendingCount'   => $devoirs->where('is_completed', false)->count(),
            ]);
        }

        // Professor or Admin
        $query = Devoir::with([
            'module',
            'group',
            'attachments',
            'completions.student' => function ($q) {
                $q->select('id', 'name', 'email');
            },
        ])->withCount('completions');

        if ($user->isProfessor()) {
            $query->where('user_id', $user->id);
        }

        if ($request->filled('module_id')) {
            $query->where('module_id', $request->module_id);
        }
        if ($request->filled('group_id')) {
            $query->where('group_id', $request->group_id);
        }
        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        $devoirs = $query->orderByDesc('deadline')->get();

        // Pre-load student counts per group to avoid N+1
        $groupIds = $devoirs->pluck('group_id')->unique()->filter();
        $studentCounts = User::where('role', 'student')
            ->whereIn('group_id', $groupIds)
            ->selectRaw('group_id, count(*) as count')
            ->groupBy('group_id')
            ->pluck('count', 'group_id');

        $devoirs = $devoirs->map(function ($devoir) use ($studentCounts) {
            $devoir->students_in_group = $studentCounts[$devoir->group_id] ?? 0;
            $hours = now()->diffInHours($devoir->deadline, false);
            $devoir->is_overdue     = $devoir->deadline->isPast();
            $devoir->is_approaching = !$devoir->is_overdue && $hours <= 48;
            return $devoir;
        });

        $modules = $user->isProfessor()
            ? $user->modules()->get()
            : Module::orderBy('name')->get();

        $groups = Group::orderBy('name')->get();

        return Inertia::render('Devoirs/Index', [
            'devoirs' => $devoirs,
            'modules' => $modules,
            'groups'  => $groups,
            'filters' => $request->only(['module_id', 'group_id', 'search']),
        ]);
    }

    public function create()
    {
        $user = auth()->user();
        if ($user->isStudent() || $user->isAdmin()) abort(403);

        $modules = $user->isAdmin()
            ? Module::with('field', 'level')->orderBy('name')->get()
            : $user->modules()->with('field', 'level')->get();

        if ($user->isAdmin()) {
            $groups = Group::with('field', 'level')->orderBy('name')->get();
        } else {
            // Professor: only groups sharing field_id + level_id with their assigned modules
            $moduleFieldLevels = $modules->map(fn($m) => ['field_id' => $m->field_id, 'level_id' => $m->level_id])->unique();
            $groups = Group::with('field', 'level')
                ->where(function ($q) use ($moduleFieldLevels) {
                    foreach ($moduleFieldLevels as $fl) {
                        $q->orWhere(function ($sub) use ($fl) {
                            $sub->where('field_id', $fl['field_id'])
                                ->where('level_id', $fl['level_id']);
                        });
                    }
                })
                ->orderBy('name')
                ->get();
        }

        return Inertia::render('Devoirs/Create', [
            'modules' => $modules,
            'groups'  => $groups,
        ]);
    }

    public function store(Request $request)
    {
        $user = auth()->user();
        if ($user->isStudent() || $user->isAdmin()) abort(403);

        $request->validate([
            'module_id'     => 'required|exists:modules,id',
            'group_id'      => 'required|exists:groups,id',
            'title'         => 'required|string|max:255',
            'description'   => 'nullable|string',
            'note'          => 'nullable|string|max:2000',
            'deadline'      => 'required|date|after:now',
            'max_grade'     => 'nullable|numeric|min:1|max:999',
            'attachments'   => 'nullable|array',
            'attachments.*' => 'file|max:51200|mimes:pdf,doc,docx,jpg,jpeg,png,gif,mp4,webm,avi,mov,ppt,pptx,xls,xlsx,zip',
        ]);

        // Professors can only create devoirs for assigned modules and matching groups
        if ($user->isProfessor()) {
            $moduleIds = $user->modules()->pluck('modules.id')->toArray();
            if (!in_array($request->module_id, $moduleIds)) {
                return back()->withErrors(['module_id' => 'You are not assigned to this module.']);
            }

            // Verify the group matches the module's field + level
            $module = Module::find($request->module_id);
            $group = Group::find($request->group_id);
            if ($module && $group && ($module->field_id !== $group->field_id || $module->level_id !== $group->level_id)) {
                return back()->withErrors(['group_id' => 'This group does not match the module\'s field/level.']);
            }
        }

        $devoir = Devoir::create([
            'user_id'     => $user->id,
            'module_id'   => $request->module_id,
            'group_id'    => $request->group_id,
            'title'       => $request->title,
            'description' => $request->description,
            'note'        => $request->note,
            'deadline'    => $request->deadline,
            'max_grade'   => $request->max_grade,
        ]);

        $this->storeAttachments($request, $devoir, 'devoirs');

        // Notify students in the group
        $students = User::where('group_id', $devoir->group_id)->where('role', 'student')->get();
        \Illuminate\Support\Facades\Notification::send($students, new NewDevoirNotification($devoir));

        return redirect()->route('devoirs.index')->with('success', 'Devoir créé avec succès.');
    }

    public function show(Devoir $devoir)
    {
        $user = auth()->user();

        // Access control: students can only see devoirs for their group
        if ($user->isStudent() && $devoir->group_id !== $user->group_id) {
            abort(403);
        }
        // Professors can only see their own devoirs
        if ($user->isProfessor() && $devoir->user_id !== $user->id) {
            abort(403);
        }

        $devoir->load('module', 'group', 'professor', 'attachments', 'completions.student');
        $devoir->is_completed  = $user->isStudent() ? $devoir->isCompletedBy($user) : null;
        $devoir->is_overdue    = $devoir->deadline->isPast();
        $hours = now()->diffInHours($devoir->deadline, false);
        $devoir->is_approaching = !$devoir->is_overdue && $hours <= 48;

        return Inertia::render('Devoirs/Show', ['devoir' => $devoir]);
    }

    public function edit(Devoir $devoir)
    {
        $user = auth()->user();
        if ($user->isStudent() || $user->isAdmin()) abort(403);

        if ($user->isProfessor() && $devoir->user_id !== $user->id) {
            abort(403);
        }

        $devoir->load('attachments');

        $modules = $user->isAdmin()
            ? Module::with('field', 'level')->orderBy('name')->get()
            : $user->modules()->with('field', 'level')->get();

        $groups = Group::with('field', 'level')->orderBy('name')->get();

        return Inertia::render('Devoirs/Edit', [
            'devoir'  => $devoir,
            'modules' => $modules,
            'groups'  => $groups,
        ]);
    }

    public function update(Request $request, Devoir $devoir)
    {
        $user = auth()->user();
        if ($user->isStudent() || $user->isAdmin()) abort(403);

        if ($user->isProfessor() && $devoir->user_id !== $user->id) {
            abort(403);
        }

        $request->validate([
            'module_id'     => 'required|exists:modules,id',
            'group_id'      => 'required|exists:groups,id',
            'title'         => 'required|string|max:255',
            'description'   => 'nullable|string',
            'note'          => 'nullable|string|max:2000',
            'deadline'      => 'required|date|after_or_equal:today',
            'max_grade'     => 'nullable|numeric|min:1|max:999',
            'attachments'   => 'nullable|array',
            'attachments.*' => 'file|max:51200|mimes:pdf,doc,docx,jpg,jpeg,png,gif,mp4,webm,avi,mov,ppt,pptx,xls,xlsx,zip',
        ]);

        // Re-validate module/group ownership for professors
        if ($user->isProfessor()) {
            $moduleIds = $user->modules()->pluck('modules.id')->toArray();
            if (!in_array($request->module_id, $moduleIds)) {
                return back()->withErrors(['module_id' => 'You are not assigned to this module.']);
            }
            $module = Module::find($request->module_id);
            $group = Group::find($request->group_id);
            if ($module && $group && ($module->field_id !== $group->field_id || $module->level_id !== $group->level_id)) {
                return back()->withErrors(['group_id' => 'This group does not match the module\'s field/level.']);
            }
        }

        $devoir->update($request->only('module_id', 'group_id', 'title', 'description', 'note', 'deadline', 'max_grade'));

        $this->storeAttachments($request, $devoir, 'devoirs');

        return redirect()->route('devoirs.index')->with('success', 'Devoir mis à jour.');
    }

    public function destroy(Devoir $devoir)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $devoir->user_id !== $user->id) {
            abort(403);
        }

        // Delete attachment files from storage
        foreach ($devoir->attachments as $att) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($att->path);
        }

        $devoir->delete();

        return redirect()->route('devoirs.index')->with('success', 'Devoir supprimé.');
    }

    /**
     * Student marks a devoir as completed (toggle).
     */
    public function toggleComplete(Devoir $devoir)
    {
        $user = auth()->user();

        if (!$user->isStudent()) {
            abort(403);
        }

        if ($devoir->group_id !== $user->group_id) {
            abort(403);
        }

        // Block toggling after deadline
        if ($devoir->deadline->isPast()) {
            return back()->withErrors(['deadline' => 'La date limite est dépassée.']);
        }

        $completion = DevoirCompletion::where('devoir_id', $devoir->id)
            ->where('user_id', $user->id)
            ->first();

        if ($completion) {
            // Don't allow untoggling if there's a submission or grade
            if ($completion->submission_text || $completion->submission_file || $completion->graded_at) {
                return back()->withErrors(['submission' => 'Vous avez déjà soumis un travail. Utilisez "Retirer la soumission" à la place.']);
            }
            $completion->delete();
            $message = 'Devoir marqué en attente.';
        } else {
            DevoirCompletion::create([
                'devoir_id'    => $devoir->id,
                'user_id'      => $user->id,
                'completed_at' => now(),
            ]);
            $message = 'Devoir marqué comme terminé!';
        }

        return back()->with('success', $message);
    }

    /**
     * Student submits work for a devoir (text + optional file).
     * Creates the completion record if not exists, updates if already submitted.
     */
    public function submit(Request $request, Devoir $devoir)
    {
        $user = auth()->user();

        if (!$user->isStudent()) abort(403);
        if ($devoir->group_id !== $user->group_id) abort(403);

        // Block submissions after deadline
        if ($devoir->deadline->isPast()) {
            return back()->withErrors(['deadline' => 'La date limite est dépassée. Vous ne pouvez plus soumettre ce devoir.']);
        }

        $request->validate([
            'submission_text' => 'nullable|string|max:5000',
            'submission_file' => 'nullable|file|max:51200|mimes:pdf,doc,docx,jpg,jpeg,png,gif,mp4,webm,zip,ppt,pptx,xls,xlsx',
        ]);

        $data = [
            'devoir_id'       => $devoir->id,
            'user_id'         => $user->id,
            'completed_at'    => now(),
            'submission_text' => $request->submission_text,
        ];

        // Handle optional file upload
        if ($request->hasFile('submission_file')) {
            $file = $request->file('submission_file');
            $path = $file->store('submissions/devoirs', 'public');
            $data['submission_file']      = $path;
            $data['submission_file_name'] = $file->getClientOriginalName();
        }

        $completion = DevoirCompletion::updateOrCreate(
            ['devoir_id' => $devoir->id, 'user_id' => $user->id],
            $data
        );

        if ($devoir->professor) {
            $devoir->professor->notify(new DevoirSubmittedNotification($completion));
        }

        return back()->with('success', 'Devoir soumis avec succès !');
    }

    /**
     * Student retracts their submission.
     */
    public function retract(Devoir $devoir)
    {
        $user = auth()->user();
        if (!$user->isStudent()) abort(403);
        if ($devoir->group_id !== $user->group_id) abort(403);

        // Block retraction after deadline
        if ($devoir->deadline->isPast()) {
            return back()->withErrors(['deadline' => 'La date limite est dépassée. Vous ne pouvez plus retirer votre soumission.']);
        }

        $completion = DevoirCompletion::where('devoir_id', $devoir->id)
            ->where('user_id', $user->id)->first();

        if ($completion) {
            // Block retraction if already graded
            if ($completion->graded_at) {
                return back()->withErrors(['grade' => 'Votre soumission a déjà été notée. Vous ne pouvez plus la retirer.']);
            }

            if ($completion->submission_file) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($completion->submission_file);
            }
            $completion->delete();
        }

        return back()->with('success', 'Soumission annulée.');
    }

    /**
     * Delete a specific attachment.
     */
    public function destroyAttachment(\App\Models\Attachment $attachment)
    {
        $devoir = $attachment->attachable;
        if (!$devoir) abort(404);

        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $devoir->user_id !== $user->id) {
            abort(403);
        }

        \Illuminate\Support\Facades\Storage::disk('public')->delete($attachment->path);
        $attachment->delete();

        return back()->with('success', 'Pièce jointe supprimée.');
    }

    /**
     * Professor grades a student's submission.
     */
    public function grade(Request $request, DevoirCompletion $completion)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        $devoir = $completion->devoir;
        if ($user->isProfessor() && $devoir->user_id !== $user->id) {
            abort(403);
        }

        $maxGrade = $devoir->max_grade ?? 20;

        $request->validate([
            'grade'    => "required|numeric|min:0|max:{$maxGrade}",
            'feedback' => 'nullable|string|max:2000',
        ]);

        $completion->update([
            'grade'     => $request->grade,
            'feedback'  => $request->feedback,
            'graded_at' => now(),
        ]);

        // Notify the student
        $completion->student->notify(new \App\Notifications\DevoirGradedNotification($completion));

        return back()->with('success', 'Note attribuée avec succès.');
    }

    // ─── Helpers ────────────────────────────────────────────────────────────────

    private function storeAttachments(Request $request, Devoir $devoir, string $folder): void
    {
        if (!$request->hasFile('attachments')) {
            return;
        }

        foreach ($request->file('attachments') as $file) {
            $path = $file->store("attachments/{$folder}", 'public');
            $mime = $file->getMimeType();

            $type = 'file';
            if (str_starts_with($mime, 'video/'))  $type = 'video';
            if (str_starts_with($mime, 'image/'))  $type = 'image';

            $devoir->attachments()->create([
                'original_name' => $file->getClientOriginalName(),
                'path'          => $path,
                'mime_type'     => $mime,
                'size'          => $file->getSize(),
                'type'          => $type,
            ]);
        }
    }
}
