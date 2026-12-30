<?php

namespace App\Models;

use App\Enums\Verdict;
use Database\Factories\SubmissionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id',
    'problem_id',
    'contest_id',
    'language_code',
    'source_code',
    'verdict',
    'score',
    'max_time_ms',
    'max_memory_kb',
    'compile_time_ms',
    'total_eval_time_ms',
    'queue_wait_ms',
    'compile_output',
    'judged_at',
])]
class Submission extends Model
{
    /** @use HasFactory<SubmissionFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'verdict' => Verdict::class,
            'score' => 'integer',
            'max_time_ms' => 'integer',
            'max_memory_kb' => 'integer',
            'compile_time_ms' => 'integer',
            'total_eval_time_ms' => 'integer',
            'queue_wait_ms' => 'integer',
            'judged_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function problem(): BelongsTo
    {
        return $this->belongsTo(Problem::class);
    }

    public function contest(): BelongsTo
    {
        return $this->belongsTo(Contest::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(SubmissionResult::class);
    }
}
