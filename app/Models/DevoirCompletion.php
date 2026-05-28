<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class DevoirCompletion extends Model
{
    protected $fillable = [
        'devoir_id',
        'user_id',
        'completed_at',
        'submission_text',
        'submission_file',
        'submission_file_name',
        'grade',
        'feedback',
        'graded_at',
    ];

    protected $casts = [
        'completed_at' => 'datetime',
        'graded_at' => 'datetime',
        'grade' => 'decimal:2',
    ];

    protected $appends = ['submission_file_url'];

    public function devoir()
    {
        return $this->belongsTo(Devoir::class);
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function getSubmissionFileUrlAttribute(): ?string
    {
        if (!$this->submission_file) return null;
        return Storage::disk('public')->url($this->submission_file);
    }
}
