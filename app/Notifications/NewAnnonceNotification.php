<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use App\Models\Annonce;

class NewAnnonceNotification extends Notification
{
    use Queueable;

    public $annonce;

    /**
     * Create a new notification instance.
     */
    public function __construct(Annonce $annonce)
    {
        $this->annonce = $annonce;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'new_annonce',
            'title' => 'Nouvelle annonce',
            'message' => "L'annonce \"{$this->annonce->title}\" vient d'être publiée.",
            'url' => route('student.dashboard'), // Student dashboard has annonces timeline
            'annonce_id' => $this->annonce->id,
            'icon' => '📢'
        ];
    }
}
