<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Traits\ResponseTrait;
use App\Models\Level;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LevelController extends Controller
{
    use ResponseTrait;

    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            if (auth()->user()->role !== 'admin') {
                abort(403, 'Unauthorized action.');
            }
            return $next($request);
        });
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $levels = Level::with(['groups', 'modules'])->get();
        return Inertia::render('Levels/Index', ['levels' => $levels]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Levels/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string'
        ]);

        Level::create($validated);

        return redirect()->route('levels.index')->with('success', 'Niveau créé avec succès.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Level $level)
    {
        $level->load([
            'groups.field',
            'groups.students',
            'modules.field',
            'modules.professors',
        ]);
        return Inertia::render('Levels/Show', ['level' => $level]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Level $level)
    {
        return Inertia::render('Levels/Edit', ['level' => $level]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Level $level)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string'
        ]);

        $level->update($validated);

        return redirect()->route('levels.index')->with('success', 'Niveau mis à jour avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Level $level)
    {
        // Check for dependencies
        if ($level->modules()->exists() || $level->groups()->exists()) {
            return back()->withErrors(['error' => 'Impossible de supprimer ce niveau : il contient des modules ou des groupes.']);
        }

        $level->delete();
        return redirect()->route('levels.index')->with('success', 'Niveau supprimé avec succès.');
    }
}
