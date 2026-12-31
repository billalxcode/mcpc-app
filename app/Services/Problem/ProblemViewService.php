<?php

namespace App\Services\Problem;

use App\Enums\Verdict;
use App\Models\Problem;
use App\Models\ProblemTestCase;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

class ProblemViewService
{
    /**
     * @return array<int, array{id: int, input: string, output: string}>
     */
    public function readSamples(Problem $problem): array
    {
        $disk = Storage::disk('local');

        return $problem->testCases()
            ->where('is_sample', true)
            ->get()
            ->map(fn (ProblemTestCase $tc): array => [
                'id' => $tc->id,
                'input' => $disk->exists($tc->input_path) ? (string) $disk->get($tc->input_path) : '',
                'output' => $disk->exists($tc->output_path) ? (string) $disk->get($tc->output_path) : '',
            ])
            ->all();
    }

    /**
     * @return array<int, array{id: int, language_code: string, verdict: string, verdict_label: string, score: int, max_time_ms: int|null, max_memory_kb: int|null, created_at: string|null}>
     */
    public function recentSubmissions(?User $user, Problem $problem, ?int $contestId = null): array
    {
        if (! $user) {
            return [];
        }

        return Submission::query()
            ->where('user_id', $user->id)
            ->where('problem_id', $problem->id)
            ->when($contestId !== null, fn ($q) => $q->where('contest_id', $contestId))
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn (Submission $sub): array => [
                'id' => $sub->id,
                'language_code' => $sub->language_code,
                'verdict' => $sub->verdict->value,
                'verdict_label' => $sub->verdict->label(),
                'score' => $sub->score,
                'max_time_ms' => $sub->max_time_ms,
                'max_memory_kb' => $sub->max_memory_kb,
                'created_at' => $sub->created_at?->toIso8601String(),
            ])
            ->all();
    }

    /**
     * @return Collection<int, array{code: string, name: string}>
     */
    public function availableLanguages(): Collection
    {
        return collect(config('grader.languages', []))
            ->map(fn (array $lang, string $code): array => ['code' => $code, 'name' => $lang['name']])
            ->values();
    }

    public function canViewEditorial(?User $user, Problem $problem): bool
    {
        if (! $user) {
            return false;
        }
        if ($user->isSetterOrAdmin()) {
            return true;
        }

        return Submission::query()
            ->where('user_id', $user->id)
            ->where('problem_id', $problem->id)
            ->where('verdict', Verdict::Accepted)
            ->exists();
    }
}
