<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['problem_id', 'name', 'points', 'order'])]
class ProblemSubtask extends Model
{
    protected function casts(): array
    {
        return [
            'points' => 'integer',
            'order' => 'integer',
        ];
    }

    public function problem(): BelongsTo
    {
        return $this->belongsTo(Problem::class);
    }

    public function testCases(): HasMany
    {
        return $this->hasMany(ProblemTestCase::class, 'subtask_id')->orderBy('order');
    }
}
