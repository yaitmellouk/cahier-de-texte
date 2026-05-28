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
                $q->where('users.id', '!=', $user->id)
                  ->select('users.id', 'users.name', 'users.role', 'users.last_seen_at', 'users.profile_photo_path');
            }, 'messages' => function($q) {
                $q->latest()->take(1);
            }])
            ->get()
            ->sortByDesc(function ($convo) {
                $latest = $convo->messages->first();
                return $latest ? $latest->created_at : $convo->created_at;
            })->values();

        // Calculate unread count per conversation
        $conversations->each(function ($convo) use ($user) {
            $convo->unread_count = Message::where('conversation_id', $convo->id)
                ->where('sender_id', '!=', $user->id)
                ->whereNull('read_at')
                ->count();
        });

        // List of all active users to start new chat (excluding self)
        $allUsers = User::where('id', '!=', $user->id)
            ->select('id', 'name', 'role', 'last_seen_at')
            ->get();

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

        // Prevent self-messaging
        if ((int) $request->recipient_id === $user->id) {
            return back()->withErrors(['recipient_id' => 'Vous ne pouvez pas vous envoyer un message à vous-même.']);
        }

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
            $conversation = Conversation::create();
            $conversation->users()->attach([
                $user->id => ['last_read_at' => now()],
                $request->recipient_id => ['last_read_at' => null],
            ]);
            $conversationId = $conversation->id;
        } else {
            $conversation = Conversation::find($conversationId);
            $conversation->users()->updateExistingPivot($user->id, ['last_read_at' => now()]);
        }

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
                $q->where('users.id', '!=', $user->id)
                  ->select('users.id', 'users.name', 'users.role', 'users.last_seen_at', 'users.profile_photo_path');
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
            'body'  => 'nullable|string',
            'audio' => 'nullable|file|max:10240|mimes:webm,ogg,mp3,wav,mp4',
        ]);

        // Ensure at least body or audio is provided
        if (empty($request->body) && !$request->hasFile('audio')) {
            return back()->withErrors(['body' => 'Veuillez saisir un message ou enregistrer un audio.']);
        }

        $user = auth()->user();
        $conversation = $user->conversations()->findOrFail($id);

        $data = [
            'sender_id' => $user->id,
            'body'      => $request->body,
        ];

        // Handle audio upload
        if ($request->hasFile('audio')) {
            $path = $request->file('audio')->store('messages/audio', 'public');
            $data['audio_path'] = $path;
            if (empty($data['body'])) {
                $data['body'] = null;
            }
        }

        $conversation->messages()->create($data);

        return redirect()->back();
    }
}
