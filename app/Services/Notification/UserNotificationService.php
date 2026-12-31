<?php

namespace App\Services\Notification;

use App\Enums\Verdict;
use App\Models\Contest;
use App\Models\ContestClarification;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Collection;

class UserNotificationService
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public function forUser(?User $user): array
    {
        if (! $user) {
            return [];
        }

        return collect()
            ->merge($this->submissionItems($user))
            ->merge($this->clarificationItems($user))
            ->merge($this->contestItems())
            ->sortByDesc('time')
            ->take(6)
            ->values()
            ->all();
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function submissionItems(User $user): Collection
    {
        return Submission::query()
            ->where('user_id', $user->id)
            ->with('problem:id,title')
            ->latest()
            ->limit(3)
            ->get()
            ->map(fn (Submission $sub): array => [
                'id' => "sub-{$sub->id}",
                'type' => 'submission',
                'tone' => $sub->verdict === Verdict::Accepted ? 'emerald' : 'magenta',
                'title' => $sub->problem?->title ?? "Submission #{$sub->id}",
                'detail' => "{$sub->verdict->label()}, Skor {$sub->score}",
                'href' => "/submissions/{$sub->id}",
                'time' => $sub->created_at?->toIso8601String(),
            ]);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function clarificationItems(User $user): Collection
    {
        return ContestClarification::query()
            ->whereNotNull('answered_at')
            ->where(fn ($q) => $q->where('user_id', $user->id)->orWhere('is_public', true))
            ->with('contest:id,slug,title')
            ->latest('answered_at')
            ->limit(2)
            ->get()
            ->map(fn (ContestClarification $clar): array => [
                'id' => "clar-{$clar->id}",
                'type' => 'clarification',
                'tone' => 'cobalt',
                'title' => $clar->contest?->title ?? 'Klarifikasi Kontes',
                'detail' => 'Klarifikasi dijawab juri',
                'href' => $clar->contest ? "/contests/{$clar->contest->slug}" : '/contests',
                'time' => $clar->answered_at?->toIso8601String(),
            ]);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function contestItems(): Collection
    {
        return Contest::query()
            ->where('is_public', true)
            ->where('end_at', '>', now())
            ->orderBy('start_at')
            ->limit(2)
            ->get()
            ->map(fn (Contest $contest): array => [
                'id' => "contest-{$contest->id}",
                'type' => 'contest',
                'tone' => 'cobalt',
                'title' => $contest->title,
                'detail' => $contest->start_at <= now() ? 'Kontes sedang berlangsung' : 'Kontes akan datang',
                'href' => "/contests/{$contest->slug}",
                'time' => $contest->start_at?->toIso8601String(),
            ]);
    }
}
