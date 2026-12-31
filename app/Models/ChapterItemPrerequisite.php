<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['chapter_item_id', 'required_item_id', 'min_score'])]
class ChapterItemPrerequisite extends Model
{
    protected function casts(): array
    {
        return ['min_score' => 'integer'];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(ChapterItem::class, 'chapter_item_id');
    }

    public function requiredItem(): BelongsTo
    {
        return $this->belongsTo(ChapterItem::class, 'required_item_id');
    }
}
