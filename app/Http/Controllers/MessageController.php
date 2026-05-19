<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MessageController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        $conversations = $user->conversations()
            ->with(['users' => function($q) use ($user) {
                // Return all other participants to display their info
                $q->where('users.id', '!=', $user->id);
            }, 'messages' => function($q) {
                $q->latest()->take(1); // Latest message preview
            }])
            ->get()
            ->sortByDesc(function ($convo) {
                $latest = $convo->messages->first();
                return $latest ? $latest->created_at : $convo->created_at;
            })->values();

        // Calculate unread count per conversation (query DB, not the eager-loaded single message)
        $conversations->each(function ($convo) use ($user) {
            $convo->unread_count = Message::where('conversation_id', $convo->id)
                ->where('sender_id', '!=', $user->id)
                ->whereNull('read_at')
                ->count();
        });

        // List of all active users to start new chat (excluding self)
        $allUsers = User::where('id', '!=', $user->id)->select('id', 'name', 'role')->get();

        return Inertia::render('Messages/Index', [
            'conversations' => $conversations,
            'allUsers'      => $allUsers,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'recipient_id' => 'required|exists:users,id',
            'body'         => 'required|string',
        ]);

        $user = auth()->user();

        // Check if explicit conversation exists between these strictly 2 users
        // A simple query to find a conversation having exactly these two users
        // This is tricky so we find conversations where BOTH users are participants, 
        // and nobody else is.
        $conversationId = null;

        $sharedConversations = $user->conversations()->whereHas('users', function($q) use ($request) {
            $q->where('users.id', $request->recipient_id);
        })->get();

        foreach ($sharedConversations as $convo) {
            if ($convo->users()->count() === 2) {
                $conversationId = $convo->id;
                break;
            }
        }

        if (!$conversationId) {
            // Create a new conversation
            $conversation = Conversation::create();
            $conversation->users()->attach([
                $user->id => ['last_read_at' => now()],
                $request->recipient_id => ['last_read_at' => null],
            ]);
            $conversationId = $conversation->id;
        } else {
            $conversation = Conversation::find($conversationId);
            // Update my last read
            $conversation->users()->updateExistingPivot($user->id, ['last_read_at' => now()]);
        }

        // Add message
        $conversation->messages()->create([
            'sender_id' => $user->id,
            'body'      => $request->body,
        ]);

        return redirect()->route('messages.show', $conversationId);
    }

    public function show($id)
    {
        $user = auth()->user();
        
        $conversation = $user->conversations()
            ->where('conversations.id', $id)
            ->with(['users' => function($q) use ($user) {
                $q->where('users.id', '!=', $user->id);
            }, 'messages.sender'])
            ->firstOrFail();

        // Mark as read
        $conversation->messages()->where('sender_id', '!=', $user->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return Inertia::render('Messages/Show', [
            'conversation' => $conversation,
        ]);
    }

    public function reply(Request $request, $id)
    {
        $request->validate([
            'body' => 'required|string',
        ]);

        $user = auth()->user();

        $conversation = $user->conversations()->findOrFail($id);

        $conversation->messages()->create([
            'sender_id' => $user->id,
            'body'      => $request->body,
        ]);

        return redirect()->back();
    }
}
