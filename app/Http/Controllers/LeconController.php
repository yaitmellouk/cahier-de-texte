<?php

namespace App\Http\Controllers;

use App\Models\Lecon;
use App\Models\Module;
use App\Models\Group;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeconController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();

        if ($user->isStudent()) {
            $lecons = Lecon::where('group_id', $user->group_id)
                ->with('module', 'professor', 'attachments')
                ->orderByDesc('created_at')
                ->get();

            return Inertia::render('Student/Lecons', [
                'lecons' => $lecons,
            ]);
        }

        $query = Lecon::with('module', 'group', 'professor', 'attachments');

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

        $lecons = $query->orderByDesc('created_at')->get();

        $modules = $user->isProfessor()
            ? $user->modules()->get()
            : Module::orderBy('name')->get();

        $groups = Group::orderBy('name')->get();

        return Inertia::render('Lecons/Index', [
            'lecons' => $lecons,
            'modules' => $modules,
            'groups' => $groups,
            'filters' => $request->only(['module_id', 'group_id', 'search']),
        ]);
    }

    public function create()
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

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

        return Inertia::render('Lecons/Create', [
            'modules' => $modules,
            'groups' => $groups,
        ]);
    }

    public function show(Lecon $lecon)
    {
        $user = auth()->user();

        if ($user->isStudent() && $lecon->group_id !== $user->group_id) {
            abort(403);
        }
        if ($user->isProfessor() && $lecon->user_id !== $user->id) {
            abort(403);
        }

        $lecon->load('module', 'group', 'professor', 'attachments');

        return Inertia::render('Lecons/Show', [
            'lecon' => $lecon,
        ]);
    }

    public function store(Request $request)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        $request->validate([
            'module_id' => 'required|exists:modules,id',
            'group_id' => 'required|exists:groups,id',
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'chapter' => 'nullable|string|max:100',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:102400|mimes:pdf,doc,docx,jpg,jpeg,png,gif,mp4,webm,avi,mov,ppt,pptx,xls,xlsx,zip',
            'recorded_video' => 'nullable|file|max:204800|mimetypes:video/webm,video/mp4,video/avi,video/quicktime,video/x-matroska',
        ]);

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

        $lecon = Lecon::create([
            'user_id' => $user->id,
            'module_id' => $request->module_id,
            'group_id' => $request->group_id,
            'title' => $request->title,
            'content' => $request->content,
            'chapter' => $request->chapter,
        ]);

        // Handle recorded video
        if ($request->hasFile('recorded_video')) {
            $file = $request->file('recorded_video');
            $path = $file->store('attachments/lecons', 'public');
            $lecon->attachments()->create([
                'original_name' => 'Video enregistree - ' . now()->format('d-m-Y H:i') . '.webm',
                'path'          => $path,
                'mime_type'     => $file->getMimeType(),
                'size'          => $file->getSize(),
                'type'          => 'video',
            ]);
        }

        $this->storeAttachments($request, $lecon);

        return redirect()->route('lecons.index')->with('success', 'Leçon publiée avec succès.');
    }

    public function edit(Lecon $lecon)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $lecon->user_id !== $user->id) {
            abort(403);
        }

        $lecon->load('attachments');

        $modules = $user->isAdmin()
            ? Module::with('field', 'level')->orderBy('name')->get()
            : $user->modules()->with('field', 'level')->get();

        $groups = Group::with('field', 'level')->orderBy('name')->get();

        return Inertia::render('Lecons/Edit', [
            'lecon' => $lecon,
            'modules' => $modules,
            'groups' => $groups,
        ]);
    }

    public function update(Request $request, Lecon $lecon)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $lecon->user_id !== $user->id) {
            abort(403);
        }

        $request->validate([
            'module_id' => 'required|exists:modules,id',
            'group_id' => 'required|exists:groups,id',
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'chapter' => 'nullable|string|max:100',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:102400|mimes:pdf,doc,docx,jpg,jpeg,png,gif,mp4,webm,avi,mov,ppt,pptx,xls,xlsx,zip',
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

        $lecon->update($request->only('module_id', 'group_id', 'title', 'content', 'chapter'));

        $this->storeAttachments($request, $lecon);

        return redirect()->route('lecons.index')->with('success', 'Leçon mise à jour.');
    }

    public function destroy(Lecon $lecon)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $lecon->user_id !== $user->id) {
            abort(403);
        }

        foreach ($lecon->attachments as $att) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($att->path);
        }

        $lecon->delete();

        return redirect()->route('lecons.index')->with('success', 'Leçon supprimée.');
    }

    /**
     * Delete a specific attachment.
     */
    public function destroyAttachment(\App\Models\Attachment $attachment)
    {
        $lecon = $attachment->attachable;
        if (!$lecon) abort(404);

        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $lecon->user_id !== $user->id) {
            abort(403);
        }

        \Illuminate\Support\Facades\Storage::disk('public')->delete($attachment->path);
        $attachment->delete();

        return back()->with('success', 'Pièce jointe supprimée.');
    }

    // ─── Helpers ────────────────────────────────────────────────────────────────

    private function storeAttachments(Request $request, Lecon $lecon): void
    {
        if (!$request->hasFile('attachments')) {
            return;
        }

        foreach ($request->file('attachments') as $file) {
            $path = $file->store('attachments/lecons', 'public');
            $mime = $file->getMimeType();

            $type = 'file';
            if (str_starts_with($mime, 'video/'))
                $type = 'video';
            if (str_starts_with($mime, 'image/'))
                $type = 'image';

            $lecon->attachments()->create([
                'original_name' => $file->getClientOriginalName(),
                'path' => $path,
                'mime_type' => $mime,
                'size' => $file->getSize(),
                'type' => $type,
            ]);
        }
    }
}
