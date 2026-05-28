<?php

namespace App\Http\Middleware;

use App\Models\SiteSetting;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        
        $unreadNotificationsCount = 0;
        $unreadMessagesCount = 0;

        if ($user) {
            $unreadNotificationsCount = $user->unreadNotifications()->count();

            if (Schema::hasTable('messages') && Schema::hasTable('conversation_participants')) {
                try {
                    $unreadMessagesCount = \App\Models\Message::join('conversation_participants', function ($join) use ($user) {
                        $join->on('messages.conversation_id', '=', 'conversation_participants.conversation_id')
                            ->where('conversation_participants.user_id', '=', $user->id);
                    })
                        ->where('messages.sender_id', '!=', $user->id)
                        ->whereNull('messages.read_at')
                        ->count();
                } catch (QueryException) {
                    $unreadMessagesCount = 0;
                }
            }
        }

        $siteSettings = SiteSetting::allSettings();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
                'unreadNotificationsCount' => $unreadNotificationsCount,
                'unreadMessagesCount' => $unreadMessagesCount,
            ],
            'site' => [
                'name'        => $siteSettings['site_name'] ?? 'Cahier Numérique',
                'logo_url'    => !empty($siteSettings['logo_path']) ? asset('storage/' . $siteSettings['logo_path']) : null,
                'favicon_url' => !empty($siteSettings['favicon_path']) ? asset('storage/' . $siteSettings['favicon_path']) : null,
            ],
        ];
    }
}
