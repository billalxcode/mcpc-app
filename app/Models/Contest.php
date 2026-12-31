<?php

namespace App\Models;

use App\Enums\ContestType;
use Database\Factories\ContestFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug',
    'title',
    'description_md',
    'type',
    'start_at',
    'end_at',
    'freeze_at',
    'is_public',
])]
class Contest extends Model
{
    /** @use HasFactory<ContestFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'type' => ContestType::class,
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'freeze_at' => 'datetime',
            'is_public' => 'boolean',
        ];
    }

    public function problems(): HasMany
    {
        return $this->hasMany(ContestProblem::class)->orderBy('order');
    }

    public function participants(): HasMany
    {
        return $this->hasMany(ContestParticipant::class);
    }

    public function clarifications(): HasMany
    {
        return $this->hasMany(ContestClarification::class);
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(Submission::class);
    }

    public function status(): string
    {
        if (now()->lt($this->start_at)) {
            return 'upcoming';
        }
        if (now()->gt($this->end_at)) {
            return 'ended';
        }

        return 'running';
    }
}
