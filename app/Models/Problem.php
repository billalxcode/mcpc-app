<?php

namespace App\Models;

use App\Enums\ScoringType;
use Database\Factories\ProblemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug',
    'title',
    'statement_md',
    'editorial_md',
    'checker_code',
    'time_limit_ms',
    'memory_limit_kb',
    'scoring_type',
    'difficulty',
    'tags',
    'is_public',
    'author_id',
])]
class Problem extends Model
{
    /** @use HasFactory<ProblemFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'time_limit_ms' => 'integer',
            'memory_limit_kb' => 'integer',
            'scoring_type' => ScoringType::class,
            'tags' => 'array',
            'is_public' => 'boolean',
        ];
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function subtasks(): HasMany
    {
        return $this->hasMany(ProblemSubtask::class)->orderBy('order');
    }

    public function testCases(): HasMany
    {
        return $this->hasMany(ProblemTestCase::class)->orderBy('order');
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(Submission::class);
    }
}
