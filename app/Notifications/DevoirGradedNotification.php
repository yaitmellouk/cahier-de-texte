<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use App\Models\DevoirCompletion;

class DevoirGradedNotification extends Notification
{
    use Queueable;

    public $completion;

    public function __construct(DevoirCompletion $completion)
    {
        $this->completion = $completion;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $devoir = $this->completion->devoir;
        $maxGrade = $devoir->max_grade ?? 20;

        return [
            'type'      => 'devoir_graded',
            'title'     => 'Devoir noté',
            'message'   => "Vous avez obtenu {$this->completion->grade}/{$maxGrade} pour \"{$devoir->title}\".",
            'url'       => route('devoirs.index'),
            'devoir_id' => $devoir->id,
            'icon'      => '📝',
        ];
    }
}
