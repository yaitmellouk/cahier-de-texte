<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use App\Models\DevoirCompletion;

class DevoirSubmittedNotification extends Notification
{
    use Queueable;

    public $completion;

    /**
     * Create a new notification instance.
     */
    public function __construct(DevoirCompletion $completion)
    {
        $this->completion = $completion;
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
        $studentName = $this->completion->student ? $this->completion->student->name : 'Un étudiant';
        $devoirTitle = $this->completion->devoir ? $this->completion->devoir->title : 'un devoir';
        return [
            'type' => 'devoir_submitted',
            'title' => 'Devoir soumis',
            'message' => "{$studentName} a soumis son travail pour \"{$devoirTitle}\".",
            'url' => route('devoirs.show', $this->completion->devoir_id),
            'devoir_id' => $this->completion->devoir_id,
            'icon' => '✅'
        ];
    }
}
