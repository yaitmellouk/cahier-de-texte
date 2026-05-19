<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use App\Models\Devoir;

class NewDevoirNotification extends Notification
{
    use Queueable;

    public $devoir;

    /**
     * Create a new notification instance.
     */
    public function __construct(Devoir $devoir)
    {
         $this->devoir = $devoir;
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
        $moduleName = $this->devoir->module ? $this->devoir->module->name : 'N/A';
        return [
            'type' => 'new_devoir',
            'title' => 'Nouveau devoir publié',
            'message' => "Un nouveau devoir \"{$this->devoir->title}\" a été ajouté pour le module {$moduleName}.",
            'url' => route('devoirs.index'), // Assuming students see devoirs on index or dashboard
            'devoir_id' => $this->devoir->id,
            'icon' => '📚'
        ];
    }
}
