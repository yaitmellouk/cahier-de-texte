<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuizQuestion extends Model
{
    protected $fillable = [
        'quiz_id', 'question', 'options', 'correct_option', 'points', 'order',
    ];

    protected $casts = [
        'options'        => 'array',
        'correct_option' => 'integer',
        'points'         => 'integer',
    ];

    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }
}
