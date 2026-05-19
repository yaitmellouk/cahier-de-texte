<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Group;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class StudentController extends Controller
{
    public function __construct()
    {
        $this->middleware(\App\Http\Middleware\AdminMiddleware::class);
    }

    public function index(Request $request)
    {
        $query = User::where('role', 'student')->with('group.field', 'group.level');

        if ($request->filled('group_id')) {
            $query->where('group_id', $request->group_id);
        }

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }

        $students = $query->orderBy('name')->paginate(20)->withQueryString();
        $groups = Group::with('field', 'level')->orderBy('name')->get();

        return Inertia::render('Students/Index', [
            'students' => $students,
            'groups' => $groups,
            'filters' => $request->only(['group_id', 'search']),
            'totalStudents' => User::where('role', 'student')->count(),
        ]);
    }

    public function create()
    {
        $groups = Group::with('field', 'level')->orderBy('name')->get();
        return Inertia::render('Students/Create', ['groups' => $groups]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'group_id' => 'required|exists:groups,id',
        ]);

        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'student',
            'group_id' => $request->group_id,
        ]);

        return redirect()->route('students.index')->with('success', 'Student created successfully.');
    }

    public function show(User $student)
    {
        if ($student->role !== 'student') abort(404);

        $student->load('group.field', 'group.level', 'devoirCompletions.devoir');

        return Inertia::render('Students/Show', [
            'student' => $student,
        ]);
    }

    public function edit(User $student)
    {
        if ($student->role !== 'student') abort(404);

        $groups = Group::with('field', 'level')->orderBy('name')->get();
        return Inertia::render('Students/Edit', [
            'student' => $student,
            'groups' => $groups,
        ]);
    }

    public function update(Request $request, User $student)
    {
        if ($student->role !== 'student') abort(404);
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $student->id,
            'group_id' => 'required|exists:groups,id',
            'password' => 'nullable|string|min:8|confirmed',
        ]);

        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'group_id' => $request->group_id,
        ];

        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $student->update($data);

        return redirect()->route('students.index')->with('success', 'Student updated successfully.');
    }

    public function destroy(User $student)
    {
        if ($student->role !== 'student') abort(404);

        $student->delete();
        return redirect()->route('students.index')->with('success', 'Student deleted successfully.');
    }
}
