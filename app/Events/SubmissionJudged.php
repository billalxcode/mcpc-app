<?php

namespace App\Events;

use App\Models\Submission;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class SubmissionJudged implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Submission $submission) {}

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        $channels = [
            new PrivateChannel("submissions.{$this->submission->id}"),
        ];

        if ($this->submission->contest_id !== null) {
            $channels[] = new Channel("contests.{$this->submission->contest_id}.scoreboard");
        }

        return $channels;
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'id' => $this->submission->id,
            'problem_id' => $this->submission->problem_id,
            'contest_id' => $this->submission->contest_id,
            'verdict' => $this->submission->verdict->value,
            'verdict_label' => $this->submission->verdict->label(),
            'score' => $this->submission->score,
            'max_time_ms' => $this->submission->max_time_ms,
            'max_memory_kb' => $this->submission->max_memory_kb,
            'compile_time_ms' => $this->submission->compile_time_ms,
            'total_eval_time_ms' => $this->submission->total_eval_time_ms,
            'queue_wait_ms' => $this->submission->queue_wait_ms,
            'judged_at' => $this->submission->judged_at?->toIso8601String(),
        ];
    }
}
