<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['user_id', 'chapter_item_id', 'status', 'best_score', 'last_score', 'attempts_count', 'started_at', 'completed_at', 'passed_at'])]
class UserItemProgress extends Model
{
    protected $table = 'user_item_progress';

    protected function casts(): array
    {
        return [
            'best_score' => 'integer', 'last_score' => 'integer', 'attempts_count' => 'integer',
            'started_at' => 'datetime', 'completed_at' => 'datetime', 'passed_at' => 'datetime',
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
}
