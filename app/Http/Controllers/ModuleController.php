<?php

namespace App\Http\Controllers;

use App\Models\Module;
use App\Models\Field;
use App\Models\Level;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Middleware\AdminMiddleware;
use Illuminate\Support\Facades\Auth;

class ModuleController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');
        $this->middleware(AdminMiddleware::class)->except(['professorModules', 'show', 'edit', 'update', 'destroy']);
    }

    public function professorModules()
    {
        $user = auth()->user();
        
        if ($user->role !== 'professor' && $user->role !== 'admin') {
            abort(403, 'Unauthorized action.');
        }

        $modules = $user->role === 'admin' 
            ? Module::with(['field', 'level'])->get()
            : $user->modules()->with(['field', 'level'])->get();

        // Stats for professor
        $totalModules = $modules->count();
        $totalDiaryEntries = $user->diaryEntries()->count();

        // Correct group count logic (matches professorGroups tab)
        $groupIdsFromDiary = $user->diaryEntries()->pluck('group_id')->toArray();
        $moduleIds = $user->modules()->pluck('modules.id')->toArray();
        $groupIdsFromModules = \App\Models\DiaryEntry::whereIn('module_id', $moduleIds)->pluck('group_id')->toArray();
        $groupIds = array_unique(array_merge($groupIdsFromDiary, $groupIdsFromModules));
        $totalGroups = count($groupIds);

        // Recent diary entries
        $recentEntries = $user->diaryEntries()->with(['module', 'group'])
            ->orderBy('session_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->limit(5)
            ->get();

        // Upcoming sessions (future diary entries)
        $now = now();
        $upcomingSessions = $user->diaryEntries()->with(['module', 'group'])
            ->where(function($q) use ($now) {
                $q->where('session_date', '>', $now->toDateString())
                  ->orWhere(function($q2) use ($now) {
                      $q2->where('session_date', $now->toDateString())
                         ->where('start_time', '>', $now->toDateTimeString());
                  });
            })
            ->orderBy('session_date')
            ->orderBy('start_time')
            ->limit(5)
            ->get();

        return Inertia::render('Professor/Modules', [
            'modules' => $modules,
            'isAdmin' => $user->role === 'admin',
            'stats' => [
                'totalModules' => $totalModules,
                'totalDiaryEntries' => $totalDiaryEntries,
                'totalGroups' => $totalGroups,
            ],
            'recentEntries' => $recentEntries,
            'upcomingSessions' => $upcomingSessions,
        ]);
    }

    public function index(Request $request)
    {
        $fields = Field::all();
        $levels = Level::all();
        $professors = User::where('role', 'professor')->get();

        $query = Module::with(['field', 'level', 'professors']);
        if ($request->filled('field_id')) {
            $query->where('field_id', $request->field_id);
        }
        if ($request->filled('level_id')) {
            $query->where('level_id', $request->level_id);
        }
        if ($request->filled('professor_id')) {
            $query->whereHas('professors', function ($q) use ($request) {
                $q->where('users.id', $request->professor_id);
            });
        }
        $modules = $query->get();

        return Inertia::render('Modules/Index', [
            'modules' => $modules,
            'fields' => $fields,
            'levels' => $levels,
            'professors' => $professors,
            'filterField' => $request->field_id ?? '',
            'filterLevel' => $request->level_id ?? '',
            'filterProfessor' => $request->professor_id ?? '',
            'canCreate' => true,
            'canEdit' => true,
            'canDelete' => true
        ]);
    }

    public function create()
    {
        $fields = Field::all();
        $levels = Level::all();
        $professors = User::where('role', 'professor')->get();

        return Inertia::render('Modules/Create', [
            'fields' => $fields,
            'levels' => $levels,
            'professors' => $professors
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'field_id' => 'required|exists:fields,id',
            'level_id' => 'required|exists:levels,id',
            'professor_ids' => 'required|array',
            'professor_ids.*' => 'exists:users,id'
        ]);

        // Verify all professor_ids are actually professors
        $invalidProfessors = User::whereIn('id', $validated['professor_ids'])->where('role', '!=', 'professor')->exists();
        if ($invalidProfessors) {
            return back()->withErrors(['professor_ids' => 'Tous les utilisateurs sélectionnés doivent être des professeurs.']);
        }

        try {
            $module = Module::create([
                'name' => $validated['name'],
                'description' => $validated['description'],
                'field_id' => $validated['field_id'],
                'level_id' => $validated['level_id'],
            ]);

            $module->professors()->attach($validated['professor_ids']);

            return redirect()->route('modules.index')
                ->with('message', 'Module created successfully');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->withErrors(['error' => 'Failed to create module. Please try again.']);
        }
    }

    public function show(Module $module)
    {
        if (auth()->user()->role === 'admin') {
            $module->load(['field', 'level', 'professors']);

            return Inertia::render('Modules/Admin/Show', [
                'module' => $module
            ]);
        } elseif ($module->professors()->where('users.id', auth()->id())->exists()) {
            $module->load(['field', 'level', 'professors']);

            return Inertia::render('Modules/Professor/Show', [
                'module' => $module
            ]);
        } else {
            abort(403, 'You are not assigned to this module.');
        }
    }

    public function edit(Module $module)
    {
        if (auth()->user()->role !== 'admin' && !$module->professors()->where('users.id', auth()->id())->exists()) {
            abort(403);
        }

        $fields = Field::all();
        $levels = Level::all();
        $professors = User::where('role', 'professor')->get();

        return Inertia::render('Modules/Edit', [
            'module' => $module->load('professors'),
            'fields' => $fields,
            'levels' => $levels,
            'professors' => $professors
        ]);
    }

    public function update(Request $request, Module $module)
    {
        if (auth()->user()->role !== 'admin' && !$module->professors()->where('users.id', auth()->id())->exists()) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'field_id' => 'required|exists:fields,id',
            'level_id' => 'required|exists:levels,id',
            'professor_ids' => 'required|array',
            'professor_ids.*' => 'exists:users,id'
        ]);

        // Verify all professor_ids are actually professors
        $invalidProfessors = User::whereIn('id', $validated['professor_ids'])->where('role', '!=', 'professor')->exists();
        if ($invalidProfessors) {
            return back()->withErrors(['professor_ids' => 'Tous les utilisateurs sélectionnés doivent être des professeurs.']);
        }

        try {
            $module->update([
                'name' => $validated['name'],
                'description' => $validated['description'],
                'field_id' => $validated['field_id'],
                'level_id' => $validated['level_id'],
            ]);

            $module->professors()->sync($validated['professor_ids']);

            return redirect()->route('modules.index')
                ->with('message', 'Module updated successfully');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->withErrors(['error' => 'Failed to update module. Please try again.']);
        }
    }

    public function destroy(Module $module)
    {
        if (auth()->user()->role !== 'admin' && !$module->professors()->where('users.id', auth()->id())->exists()) {
            abort(403);
        }

        try {
            $module->professors()->detach();
            $module->delete();

            return redirect()->route('modules.index')
                ->with('message', 'Module deleted successfully');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withErrors(['error' => 'Failed to delete module. Please try again.']);
        }
    }
}
