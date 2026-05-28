<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use App\Models\Quiz;

class NewQuizNotification extends Notification
{
    use Queueable;

    public $quiz;

    public function __construct(Quiz $quiz)
    {
        $this->quiz = $quiz;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $moduleName = $this->quiz->module ? $this->quiz->module->name : 'N/A';
        return [
            'type' => 'new_quiz',
            'title' => 'Nouveau quiz disponible',
            'message' => "Un nouveau quiz \"{$this->quiz->title}\" est disponible pour le module {$moduleName}.",
            'url' => route('quizzes.show', $this->quiz->id),
            'quiz_id' => $this->quiz->id,
            'icon' => '📝',
        ];
    }
}
