<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'chapter_id', 'title', 'type', 'content_md', 'problem_id', 'order',
    'is_required', 'passing_score', 'min_correct', 'allow_retake', 'max_attempts', 'time_limit_minutes',
])]
class ChapterItem extends Model
{
    protected function casts(): array
    {
        return [
            'order' => 'integer', 'is_required' => 'boolean', 'passing_score' => 'integer',
            'min_correct' => 'integer', 'allow_retake' => 'boolean',
            'max_attempts' => 'integer', 'time_limit_minutes' => 'integer',
        ];
    }

    public function chapter(): BelongsTo
    {
        return $this->belongsTo(CourseChapter::class, 'chapter_id');
    }

    public function problem(): BelongsTo
    {
        return $this->belongsTo(Problem::class);
    }

    public function prerequisites(): HasMany
    {
        return $this->hasMany(ChapterItemPrerequisite::class, 'chapter_item_id');
    }

    public function questions(): HasMany
    {
        return $this->hasMany(AssessmentQuestion::class, 'chapter_item_id')->orderBy('order');
    }

    public function normalizedType(): string
    {
        return match ($this->type) {
            'lesson' => 'reading',
            'problem' => 'practice_lab',
            default => $this->type,
        };
    }

    public function isReading(): bool
    {
        return $this->normalizedType() === 'reading';
    }

    public function isPracticeLab(): bool
    {
        return $this->normalizedType() === 'practice_lab';
    }

    public function isAssessment(): bool
    {
        return in_array($this->normalizedType(), ['quiz', 'examination'], true);
    }
}
