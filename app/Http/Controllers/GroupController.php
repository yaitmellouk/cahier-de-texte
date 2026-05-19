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
        $query = Group::with(['field', 'level', 'diaryEntries']);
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
        $group->load(['field', 'level', 'diaryEntries']);
        return Inertia::render('Groups/Show', ['group' => $group]);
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

        // Get group IDs from diary entries by this professor
        $groupIdsFromDiary = $user->diaryEntries()->pluck('group_id')->toArray();

        // Get group IDs from modules taught by this professor (via diary entries)
        $moduleIds = $user->modules()->pluck('modules.id')->toArray();
        $groupIdsFromModules = \App\Models\DiaryEntry::whereIn('module_id', $moduleIds)->pluck('group_id')->toArray();

        $groupIds = array_unique(array_merge($groupIdsFromDiary, $groupIdsFromModules));

        $query = Group::with(['field', 'level'])
            ->whereIn('id', $groupIds);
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
