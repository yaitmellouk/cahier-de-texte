<?php

namespace App\Http\Controllers;

use App\Models\Todo;
use Illuminate\Http\Request;

class TodoController extends Controller
{
    public function store(Request $request)
    {
        if (auth()->user()->isStudent()) abort(403);

        $request->validate([
            'title'    => 'required|string|max:255',
            'priority' => 'in:low,medium,high',
            'due_date' => 'nullable|date',
        ]);

        Todo::create([
            'user_id'  => auth()->id(),
            'title'    => $request->title,
            'priority' => $request->priority ?? 'medium',
            'due_date' => $request->due_date,
        ]);

        return back()->with('success', 'Tâche ajoutée.');
    }

    public function toggle(Todo $todo)
    {
        if ($todo->user_id !== auth()->id()) abort(403);

        $todo->update(['is_done' => !$todo->is_done]);

        return back();
    }

    public function destroy(Todo $todo)
    {
        if ($todo->user_id !== auth()->id()) abort(403);

        $todo->delete();

        return back()->with('success', 'Tâche supprimée.');
    }
}
