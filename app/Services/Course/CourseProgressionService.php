<?php

namespace App\Services\Course;

use App\Enums\Verdict;
use App\Models\AssessmentAttempt;
use App\Models\ChapterItem;
use App\Models\ChapterItemPrerequisite;
use App\Models\Course;
use App\Models\CourseCertificate;
use App\Models\CourseChapter;
use App\Models\Submission;
use App\Models\User;
use App\Models\UserItemProgress;
use Illuminate\Support\Collection;

class CourseProgressionService
{
    public function __construct(private CourseCertificateService $certificates) {}

    /**
     * @return array<string, mixed>
     */
    public function buildCourseState(Course $course, ?User $user): array
    {
        $itemIds = $course->chapters->flatMap(fn (CourseChapter $c) => $c->items)->pluck('id');
        $progressMap = $this->loadProgressMap($user, $itemIds);
        $problemBestMap = $this->loadProblemBestMap($user, $course);
        $attemptMap = $this->loadLatestAttemptMap($user, $itemIds);

        return $this->assembleState($course, $user, $progressMap, $problemBestMap, $attemptMap);
    }

    public function isItemUnlocked(ChapterItem $item, ?User $user): bool
    {
        return $this->lockReason($item, $user) === null;
    }

    public function lockReason(ChapterItem $item, ?User $user): ?string
    {
        $course = $item->chapter->course()->with('chapters.items.prerequisites.requiredItem')->first();
        if (! $course) {
            return null;
        }
        $state = $this->buildCourseState($course, $user);

        return $state['item_locks'][$item->id] ?? null;
    }

    /**
     * @param  Collection<int, int>  $itemIds
     * @return Collection<int, UserItemProgress>
     */
    private function loadProgressMap(?User $user, Collection $itemIds): Collection
    {
        if (! $user || $itemIds->isEmpty()) {
            return collect();
        }

        return UserItemProgress::query()
            ->where('user_id', $user->id)
            ->whereIn('chapter_item_id', $itemIds)
            ->get()
            ->keyBy('chapter_item_id');
    }

    /**
     * @return array<int, array{solved: bool, best_score: int}>
     */
    private function loadProblemBestMap(?User $user, Course $course): array
    {
        if (! $user) {
            return [];
        }
        $problemIds = $course->chapters->flatMap(fn (CourseChapter $c) => $c->items)->pluck('problem_id')->filter()->unique();
        if ($problemIds->isEmpty()) {
            return [];
        }

        return $this->aggregateProblemScores($user, $problemIds);
    }

    /**
     * @param  Collection<int, int>  $problemIds
     * @return array<int, array{solved: bool, best_score: int}>
     */
    private function aggregateProblemScores(User $user, Collection $problemIds): array
    {
        $subs = Submission::query()
            ->where('user_id', $user->id)
            ->whereIn('problem_id', $problemIds)
            ->get(['problem_id', 'verdict', 'score'])
            ->groupBy('problem_id');

        $map = [];
        foreach ($subs as $pid => $group) {
            $map[(int) $pid] = [
                'solved' => $group->contains(fn (Submission $s): bool => $s->verdict === Verdict::Accepted),
                'best_score' => (int) $group->max('score'),
            ];
        }

        return $map;
    }

    /**
     * @param  Collection<int, int>  $itemIds
     * @return Collection<int, AssessmentAttempt>
     */
    private function loadLatestAttemptMap(?User $user, Collection $itemIds): Collection
    {
        if (! $user || $itemIds->isEmpty()) {
            return collect();
        }

        return AssessmentAttempt::query()
            ->where('user_id', $user->id)
            ->whereIn('chapter_item_id', $itemIds)
            ->with('answers')
            ->orderByDesc('attempt_number')
            ->get()
            ->unique('chapter_item_id')
            ->keyBy('chapter_item_id');
    }

    /**
     * @param  Collection<int, UserItemProgress>  $progressMap
     * @param  array<int, array{solved: bool, best_score: int}>  $problemBestMap
     * @param  Collection<int, AssessmentAttempt>  $attemptMap
     * @return array<string, mixed>
     */
    private function assembleState(
        Course $course,
        ?User $user,
        Collection $progressMap,
        array $problemBestMap,
        Collection $attemptMap,
    ): array {
        $resolved = $this->resolveAllItemStatuses($course, $progressMap, $problemBestMap);
        $chapterLocks = $this->resolveChapterLocks($course, $resolved);
        $itemLocks = $this->resolveItemLocks($course, $resolved, $chapterLocks);
        $summary = $this->buildCourseSummary($resolved);
        $certificate = $this->certificates->syncForUser($course, $user, $resolved, $summary['average_score']);

        return [
            'resolved' => $resolved,
            'chapter_locks' => $chapterLocks,
            'item_locks' => $itemLocks,
            'attempt_map' => $attemptMap,
            'summary' => $summary,
            'certificate' => $this->mapCertificate($certificate),
        ];
    }

    /**
     * @return array{certificate_code: string, final_score: int, issued_at: string|null}|null
     */
    private function mapCertificate(?CourseCertificate $cert): ?array
    {
        if (! $cert) {
            return null;
        }

        return [
            'certificate_code' => $cert->certificate_code,
            'final_score' => $cert->final_score,
            'issued_at' => $cert->issued_at?->toIso8601String(),
        ];
    }

    /**
     * @param  Collection<int, UserItemProgress>  $progressMap
     * @param  array<int, array{solved: bool, best_score: int}>  $problemBestMap
     * @return array<int, array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}>
     */
    private function resolveAllItemStatuses(Course $course, Collection $progressMap, array $problemBestMap): array
    {
        $resolved = [];
        foreach ($course->chapters as $chapter) {
            foreach ($chapter->items as $item) {
                $resolved[$item->id] = $this->resolveSingleItem($item, $progressMap->get($item->id), $problemBestMap);
            }
        }

        return $resolved;
    }

    /**
     * @param  array<int, array{solved: bool, best_score: int}>  $problemBestMap
     * @return array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}
     */
    private function resolveSingleItem(ChapterItem $item, ?UserItemProgress $prog, array $problemBestMap): array
    {
        if ($item->isPracticeLab() && $item->problem_id !== null) {
            return $this->resolvePracticeLabState($item, $problemBestMap[$item->problem_id] ?? null);
        }

        $status = $prog?->status ?? 'not_started';
        $done = in_array($status, ['completed', 'passed'], true);

        return [
            'status' => $status,
            'best_score' => $prog?->best_score ?? 0,
            'last_score' => $prog?->last_score ?? 0,
            'attempts_count' => $prog?->attempts_count ?? 0,
            'started_at' => $prog?->started_at?->toIso8601String(),
            'done' => $done,
        ];
    }

    /**
     * @param  array{solved: bool, best_score: int}|null  $probStat
     * @return array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}
     */
    private function resolvePracticeLabState(ChapterItem $item, ?array $probStat): array
    {
        if ($probStat === null) {
            return ['status' => 'not_started', 'best_score' => 0, 'last_score' => 0, 'attempts_count' => 0, 'done' => false];
        }
        $minScore = $item->passing_score;
        $done = $minScore !== null ? $probStat['best_score'] >= $minScore : $probStat['solved'];

        return [
            'status' => $done ? 'passed' : 'in_progress',
            'best_score' => $probStat['best_score'],
            'last_score' => $probStat['best_score'],
            'attempts_count' => 1,
            'done' => $done,
        ];
    }

    /**
     * @param  array<int, array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}>  $resolved
     * @return array<int, string|null>
     */
    private function resolveChapterLocks(Course $course, array $resolved): array
    {
        $locks = [];
        $previous = null;
        foreach ($course->chapters as $chapter) {
            $lockedByPrev = $previous !== null && $chapter->require_previous_chapter && ! $this->isChapterCompleted($previous, $resolved);
            $locks[$chapter->id] = $lockedByPrev ? "Selesaikan seluruh syarat pada {$previous->title} terlebih dahulu." : null;
            $previous = $chapter;
        }

        return $locks;
    }

    /**
     * @param  array<int, array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}>  $resolved
     */
    private function isChapterCompleted(CourseChapter $chapter, array $resolved): bool
    {
        foreach ($chapter->items as $item) {
            if ($item->is_required && ! ($resolved[$item->id]['done'] ?? false)) {
                return false;
            }
        }

        return true;
    }

    /**
     * @param  array<int, array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}>  $resolved
     * @param  array<int, string|null>  $chapterLocks
     * @return array<int, string|null>
     */
    private function resolveItemLocks(Course $course, array $resolved, array $chapterLocks): array
    {
        $locks = [];
        foreach ($course->chapters as $chapter) {
            foreach ($chapter->items as $item) {
                $locks[$item->id] = $chapterLocks[$chapter->id] ?? $this->firstFailedPrerequisite($item, $resolved);
            }
        }

        return $locks;
    }

    /**
     * @param  array<int, array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}>  $resolved
     */
    private function firstFailedPrerequisite(ChapterItem $item, array $resolved): ?string
    {
        foreach ($item->prerequisites as $prereq) {
            $reason = $this->checkPrerequisite($prereq, $resolved[$prereq->required_item_id] ?? null);
            if ($reason !== null) {
                return $reason;
            }
        }

        return null;
    }

    /**
     * @param  array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}|null  $reqState
     */
    private function checkPrerequisite(ChapterItemPrerequisite $prereq, ?array $reqState): ?string
    {
        $title = $prereq->requiredItem?->title ?? 'step sebelumnya';
        if ($reqState === null || ! $reqState['done']) {
            return "Selesaikan \"{$title}\" terlebih dahulu.";
        }
        if ($prereq->min_score !== null && $reqState['best_score'] < $prereq->min_score) {
            return "Capai skor minimal {$prereq->min_score} pada \"{$title}\".";
        }

        return null;
    }

    /**
     * @param  array<int, array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}>  $resolved
     * @return array{total_items: int, completed_items: int, progress_percent: int, average_score: int}
     */
    private function buildCourseSummary(array $resolved): array
    {
        $total = count($resolved);
        $completed = collect($resolved)->where('done', true)->count();
        $scored = collect($resolved)->where('attempts_count', '>', 0);

        return [
            'total_items' => $total,
            'completed_items' => $completed,
            'progress_percent' => $total > 0 ? (int) round(($completed / $total) * 100) : 0,
            'average_score' => $scored->isNotEmpty() ? (int) round((float) $scored->avg('best_score')) : 0,
        ];
    }
}
