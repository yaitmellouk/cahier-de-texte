<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuizAttempt extends Model
{
    protected $fillable = [
        'quiz_id', 'user_id', 'answers',
        'score', 'max_score', 'started_at', 'completed_at',
    ];

    protected $casts = [
        'answers'      => 'array',
        'score'        => 'decimal:2',
        'max_score'    => 'decimal:2',
        'started_at'   => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function getPercentageAttribute(): ?float
    {
        if (!$this->max_score || $this->max_score == 0) return null;
        return round(($this->score / $this->max_score) * 100, 1);
    }
}
