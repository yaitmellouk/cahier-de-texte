<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class ProfessorController extends Controller
{
    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            if (auth()->user()->role !== 'admin') {
                abort(403, 'Unauthorized action.');
            }
            return $next($request);
        });
    }

    public function index(Request $request)
    {
        $query = User::where('role', 'professor');
        if ($request->has('type') && in_array($request->type, ['permanent', 'vacataire'])) {
            $query->where('professor_type', $request->type);
        }
        $professors = $query
            ->withCount('diaryEntries')
            ->withCount('modules')
            ->get();

        return Inertia::render('Professors/Index', [
            'professors' => $professors,
            'filterType' => $request->type ?? '',
        ]);
    }

    public function create()
    {
        return Inertia::render('Professors/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'professor_type' => 'required|string|in:permanent,vacataire',
        ]);

        $professor = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'professor',
            'professor_type' => $validated['professor_type'],
        ]);

        return redirect()->route('professors.index')
            ->with('message', 'Professor created successfully');
    }

    public function show(User $professor)
    {
        if ($professor->role !== 'professor') abort(404);

        $professor->load(['modules.field', 'modules.level']);
        $recent_diary_entries = $professor->diaryEntries()->with(['module', 'group'])
            ->orderBy('session_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->limit(5)
            ->get();
        return Inertia::render('Professors/Show', [
            'professor' => $professor,
            'recent_diary_entries' => $recent_diary_entries,
            'modules' => $professor->modules,
        ]);
    }

    public function edit(User $professor)
    {
        if ($professor->role !== 'professor') abort(404);

        return Inertia::render('Professors/Edit', [
            'professor' => $professor
        ]);
    }

    public function update(Request $request, User $professor)
    {
        if ($professor->role !== 'professor') abort(404);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $professor->id,
            'password' => 'nullable|string|min:8|confirmed',
            'professor_type' => 'required|string|in:permanent,vacataire',
        ]);

        $professor->name = $validated['name'];
        $professor->email = $validated['email'];
        $professor->professor_type = $validated['professor_type'];
        
        if (!empty($validated['password'])) {
            $professor->password = Hash::make($validated['password']);
        }

        $professor->save();

        return redirect()->route('professors.index')
            ->with('message', 'Professor updated successfully');
    }

    public function destroy(User $professor)
    {
        if ($professor->role !== 'professor') abort(404);

        $professor->delete();

        return redirect()->route('professors.index')
            ->with('message', 'Professor deleted successfully');
    }
}
