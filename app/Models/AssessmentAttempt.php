<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id', 'chapter_item_id', 'attempt_number', 'score',
    'correct_count', 'wrong_count', 'total_questions', 'is_passed', 'started_at', 'submitted_at',
])]
class AssessmentAttempt extends Model
{
    protected function casts(): array
    {
        return [
            'attempt_number' => 'integer', 'score' => 'integer', 'correct_count' => 'integer',
            'wrong_count' => 'integer', 'total_questions' => 'integer', 'is_passed' => 'boolean',
            'started_at' => 'datetime', 'submitted_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(ChapterItem::class, 'chapter_item_id');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(AssessmentAttemptAnswer::class, 'attempt_id');
    }
}
