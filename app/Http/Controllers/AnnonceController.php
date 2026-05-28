<?php

namespace App\Http\Controllers;

use App\Models\Annonce;
use App\Models\Group;
use App\Models\User;
use App\Notifications\NewAnnonceNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AnnonceController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();

        if ($user->isStudent()) {
            // Students see annonces for their group OR global ones (group_id null)
            $annonces = Annonce::where(function ($q) use ($user) {
                $q->where('group_id', $user->group_id)
                  ->orWhereNull('group_id');
            })
            ->with('author', 'group')
            ->orderByDesc('created_at')
            ->get();

            return Inertia::render('Student/Annonces', [
                'annonces' => $annonces,
            ]);
        }

        $query = Annonce::with('author', 'group');

        if ($user->isProfessor()) {
            $query->where('user_id', $user->id);
        }

        $annonces = $query->orderByDesc('created_at')->get();
        $groups = Group::orderBy('name')->get();

        return Inertia::render('Annonces/Index', [
            'annonces' => $annonces,
            'groups' => $groups,
        ]);
    }

    public function create()
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isAdmin()) {
            $groups = Group::with('field', 'level')->orderBy('name')->get();
        } else {
            // Professor: only groups sharing field_id + level_id with their assigned modules
            $modules = $user->modules()->with('field', 'level')->get();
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

        return Inertia::render('Annonces/Create', ['groups' => $groups]);
    }

    public function store(Request $request)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'group_id' => 'nullable|exists:groups,id',
        ]);

        // Professors can only send annonces to their groups (or leave null for their groups' students)
        if ($user->isProfessor() && $request->group_id) {
            $modules = $user->modules()->get();
            $allowedGroupIds = Group::where(function ($q) use ($modules) {
                foreach ($modules as $m) {
                    $q->orWhere(function ($sub) use ($m) {
                        $sub->where('field_id', $m->field_id)
                            ->where('level_id', $m->level_id);
                    });
                }
            })->pluck('id')->toArray();

            if (!in_array($request->group_id, $allowedGroupIds)) {
                return back()->withErrors(['group_id' => 'You cannot send announcements to this group.']);
            }
        }

        // Professors cannot send global annonces (null group_id = all students)
        if ($user->isProfessor() && !$request->group_id) {
            return back()->withErrors(['group_id' => 'Please select a specific group.']);
        }

        $annonce = Annonce::create([
            'user_id' => $user->id,
            'group_id' => $request->group_id,
            'title' => $request->title,
            'content' => $request->content,
        ]);

        if ($request->group_id) {
            $students = User::where('group_id', $request->group_id)->where('role', 'student')->get();
        } else {
            $students = User::where('role', 'student')->get();
        }
        \Illuminate\Support\Facades\Notification::send($students, new NewAnnonceNotification($annonce));

        return redirect()->route('annonces.index')->with('success', 'Annonce published successfully.');
    }

    public function show(Annonce $annonce)
    {
        $user = auth()->user();

        // Students can only see annonces for their group or global
        if ($user->isStudent()) {
            if ($annonce->group_id !== null && $annonce->group_id !== $user->group_id) {
                abort(403);
            }
        }

        // Professors can only see their own annonces
        if ($user->isProfessor() && $annonce->user_id !== $user->id) {
            abort(403);
        }

        $annonce->load('author', 'group');

        return Inertia::render('Annonces/Show', [
            'annonce' => $annonce,
        ]);
    }

    public function edit(Annonce $annonce)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $annonce->user_id !== $user->id) {
            abort(403);
        }

        if ($user->isAdmin()) {
            $groups = Group::with('field', 'level')->orderBy('name')->get();
        } else {
            $modules = $user->modules()->get();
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

        return Inertia::render('Annonces/Edit', [
            'annonce' => $annonce,
            'groups' => $groups,
        ]);
    }

    public function update(Request $request, Annonce $annonce)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $annonce->user_id !== $user->id) {
            abort(403);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'group_id' => 'nullable|exists:groups,id',
        ]);

        // Re-validate group ownership for professors
        if ($user->isProfessor()) {
            if (!$request->group_id) {
                return back()->withErrors(['group_id' => 'Please select a specific group.']);
            }
            $modules = $user->modules()->get();
            $allowedGroupIds = Group::where(function ($q) use ($modules) {
                foreach ($modules as $m) {
                    $q->orWhere(function ($sub) use ($m) {
                        $sub->where('field_id', $m->field_id)
                            ->where('level_id', $m->level_id);
                    });
                }
            })->pluck('id')->toArray();
            if (!in_array($request->group_id, $allowedGroupIds)) {
                return back()->withErrors(['group_id' => 'You cannot send announcements to this group.']);
            }
        }

        $annonce->update($request->only('title', 'content', 'group_id'));

        return redirect()->route('annonces.index')->with('success', 'Annonce updated successfully.');
    }

    public function destroy(Annonce $annonce)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        if ($user->isProfessor() && $annonce->user_id !== $user->id) {
            abort(403);
        }

        $annonce->delete();

        return redirect()->route('annonces.index')->with('success', 'Annonce deleted successfully.');
    }
}
