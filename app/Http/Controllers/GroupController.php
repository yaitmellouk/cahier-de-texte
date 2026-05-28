<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Traits\ResponseTrait;
use App\Models\Group;
use App\Models\Field;
use App\Models\Level;
use Illuminate\Http\Request;
use Inertia\Inertia;

class GroupController extends Controller
{
    use ResponseTrait;

    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            if (auth()->user()->role !== 'admin') {
                abort(403, 'Unauthorized action.');
            }
            return $next($request);
        })->except(['professorGroups']);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $fields = Field::all();
        $levels = Level::all();
        $query = Group::with(['field', 'level'])
            ->withCount('students');
        if ($request->filled('field_id')) {
            $query->where('field_id', $request->field_id);
        }
        if ($request->filled('level_id')) {
            $query->where('level_id', $request->level_id);
        }
        $groups = $query->get();
        return Inertia::render('Groups/Index', [
            'groups' => $groups,
            'fields' => $fields,
            'levels' => $levels,
            'filterField' => $request->field_id ?? '',
            'filterLevel' => $request->level_id ?? '',
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $fields = Field::all();
        $levels = Level::all();
        return Inertia::render('Groups/Create', [
            'fields' => $fields,
            'levels' => $levels
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'field_id' => 'required|exists:fields,id',
            'level_id' => 'required|exists:levels,id'
        ]);

        Group::create($validated);

        return redirect()->route('groups.index')->with('success', 'Groupe créé avec succès.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Group $group)
    {
        $group->load([
            'field',
            'level',
            'diaryEntries.module',
            'students' => fn($q) => $q->select('id', 'name', 'email', 'group_id', 'profile_photo_path')->orderBy('name'),
        ]);
        $group->loadCount('students');

        $modules = \App\Models\Module::where('field_id', $group->field_id)
            ->where('level_id', $group->level_id)
            ->with('professors')
            ->get();

        return Inertia::render('Groups/Show', [
            'group' => $group,
            'modules' => $modules,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Group $group)
    {
        $fields = Field::all();
        $levels = Level::all();
        return Inertia::render('Groups/Edit', [
            'group' => $group,
            'fields' => $fields,
            'levels' => $levels
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Group $group)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'field_id' => 'required|exists:fields,id',
            'level_id' => 'required|exists:levels,id'
        ]);

        $group->update($validated);

        return redirect()->route('groups.index')->with('success', 'Groupe mis à jour avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Group $group)
    {
        // Check for dependencies before deleting
        $studentCount = \App\Models\User::where('group_id', $group->id)->where('role', 'student')->count();
        if ($studentCount > 0) {
            return back()->withErrors(['error' => "Impossible de supprimer ce groupe : {$studentCount} étudiant(s) y sont affectés."]);
        }

        $devoirCount = \App\Models\Devoir::where('group_id', $group->id)->count();
        $leconCount = \App\Models\Lecon::where('group_id', $group->id)->count();
        $quizCount = \App\Models\Quiz::where('group_id', $group->id)->count();
        if ($devoirCount + $leconCount + $quizCount > 0) {
            return back()->withErrors(['error' => 'Impossible de supprimer ce groupe : il contient des devoirs, leçons ou quiz.']);
        }

        $group->delete();
        return redirect()->route('groups.index')->with('success', 'Groupe supprimé avec succès.');
    }

    /**
     * Show all groups for the authenticated professor, with filters.
     */
    public function professorGroups(Request $request)
    {
        $user = auth()->user();
        if ($user->role !== 'professor') {
            abort(403, 'Unauthorized action.');
        }
        $fields = Field::all();
        $levels = Level::all();

        $moduleFieldLevels = $user->modules()
            ->select('modules.field_id', 'modules.level_id')
            ->get()
            ->unique(fn($module) => $module->field_id . '-' . $module->level_id);

        $query = Group::with(['field', 'level', 'students' => fn($q) => $q->select('id', 'name', 'email', 'group_id', 'profile_photo_path')->orderBy('name')])
            ->withCount('students');

        if ($moduleFieldLevels->isEmpty()) {
            $query->whereRaw('1 = 0');
        } else {
            $query->where(function ($q) use ($moduleFieldLevels) {
                foreach ($moduleFieldLevels as $module) {
                    $q->orWhere(function ($sub) use ($module) {
                        $sub->where('field_id', $module->field_id)
                            ->where('level_id', $module->level_id);
                    });
                }
            });
        }
        if ($request->filled('field_id')) {
            $query->where('field_id', $request->field_id);
        }
        if ($request->filled('level_id')) {
            $query->where('level_id', $request->level_id);
        }
        $groups = $query->get();

        return Inertia::render('Professor/Groups', [
            'groups' => $groups,
            'fields' => $fields,
            'levels' => $levels,
            'filterField' => $request->field_id ?? '',
            'filterLevel' => $request->level_id ?? '',
            'auth' => ['user' => $user],
        ]);
    }

}
