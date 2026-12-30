<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'problem_id',
    'subtask_id',
    'input_path',
    'output_path',
    'is_sample',
    'order',
])]
class ProblemTestCase extends Model
{
    protected function casts(): array
    {
        return [
            'is_sample' => 'boolean',
            'order' => 'integer',
        ];
    }

    public function problem(): BelongsTo
    {
        return $this->belongsTo(Problem::class);
    }

    public function subtask(): BelongsTo
    {
        return $this->belongsTo(ProblemSubtask::class, 'subtask_id');
    }
}
