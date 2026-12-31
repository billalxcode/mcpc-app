<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Submission;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Submission
 */
class SubmissionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'username' => $this->whenLoaded('user', fn (): string => $this->user->username),
            'user_avatar_url' => $this->whenLoaded('user', fn (): ?string => $this->user->avatarUrl()),
            'problem_slug' => $this->whenLoaded('problem', fn (): string => $this->problem->slug),
            'problem_title' => $this->whenLoaded('problem', fn (): string => $this->problem->title),
            'contest_id' => $this->contest_id,
            'language_code' => $this->language_code,
            'verdict' => $this->verdict->value,
            'verdict_label' => $this->verdict->label(),
            'score' => $this->score,
            'max_time_ms' => $this->max_time_ms,
            'max_memory_kb' => $this->max_memory_kb,
            'compile_time_ms' => $this->compile_time_ms,
            'total_eval_time_ms' => $this->total_eval_time_ms,
            'queue_wait_ms' => $this->queue_wait_ms,
            'judged_at' => $this->judged_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
