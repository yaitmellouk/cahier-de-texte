<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Quiz extends Model
{
    protected $fillable = [
        'user_id', 'module_id', 'group_id',
        'title', 'description', 'duration_minutes',
        'is_published', 'available_from', 'available_until',
    ];

    protected $casts = [
        'is_published'    => 'boolean',
        'available_from'  => 'datetime',
        'available_until' => 'datetime',
        'duration_minutes' => 'integer',
    ];

    public function professor()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function module()
    {
        return $this->belongsTo(Module::class);
    }

    public function group()
    {
        return $this->belongsTo(Group::class);
    }

    public function questions()
    {
        return $this->hasMany(QuizQuestion::class)->orderBy('order');
    }

    public function attempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    public function attemptBy(User $user)
    {
        return $this->attempts()->where('user_id', $user->id)->first();
    }

    public function getTotalPointsAttribute(): int
    {
        return $this->questions->sum('points');
    }
}
