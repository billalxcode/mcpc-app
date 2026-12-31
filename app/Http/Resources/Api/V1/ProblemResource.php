<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Problem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Problem
 */
class ProblemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'difficulty' => $this->difficulty,
            'scoring_type' => $this->scoring_type->value,
            'time_limit_ms' => $this->time_limit_ms,
            'memory_limit_kb' => $this->memory_limit_kb,
            'tags' => $this->tags ?? [],
            'submissions_count' => $this->whenCounted('submissions'),
            'accepted_count' => $this->whenCounted('accepted'),
        ];
    }
}
