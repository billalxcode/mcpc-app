<?php

namespace App\Models;

use App\Enums\Verdict;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'submission_id',
    'test_case_id',
    'verdict',
    'time_ms',
    'cpu_time_ms',
    'wall_time_ms',
    'memory_kb',
])]
class SubmissionResult extends Model
{
    protected function casts(): array
    {
        return [
            'verdict' => Verdict::class,
            'time_ms' => 'integer',
            'cpu_time_ms' => 'integer',
            'wall_time_ms' => 'integer',
            'memory_kb' => 'integer',
        ];
    }

    public function submission(): BelongsTo
    {
        return $this->belongsTo(Submission::class);
    }

    public function testCase(): BelongsTo
    {
        return $this->belongsTo(ProblemTestCase::class, 'test_case_id');
    }
}
