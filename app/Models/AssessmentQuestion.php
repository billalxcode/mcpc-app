<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['chapter_item_id', 'question_md', 'explanation_md', 'points', 'order'])]
class AssessmentQuestion extends Model
{
    protected function casts(): array
    {
        return ['points' => 'integer', 'order' => 'integer'];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(ChapterItem::class, 'chapter_item_id');
    }

    public function options(): HasMany
    {
        return $this->hasMany(AssessmentOption::class, 'question_id')->orderBy('order');
    }
}
