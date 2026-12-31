<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['course_id', 'slug', 'title', 'order', 'require_previous_chapter'])]
class CourseChapter extends Model
{
    protected function casts(): array
    {
        return [
            'order' => 'integer',
            'require_previous_chapter' => 'boolean',
        ];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(ChapterItem::class, 'chapter_id')->orderBy('order');
    }
}
