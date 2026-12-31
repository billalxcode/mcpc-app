<?php

namespace App\Services\Course;

use App\Models\AssessmentAttempt;
use App\Models\AssessmentOption;
use App\Models\AssessmentQuestion;
use App\Models\ChapterItem;
use App\Models\User;
use App\Models\UserItemProgress;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AssessmentGradingService
{
    public function __construct(private CourseProgressionService $progression) {}

    public function markReadingCompleted(User $user, ChapterItem $item): UserItemProgress
    {
        abort_unless($item->isReading(), 422, 'Item ini bukan materi bacaan.');
        $lock = $this->progression->lockReason($item, $user);
        abort_if($lock !== null, 403, $lock ?? 'Step masih terkunci.');

        return UserItemProgress::updateOrCreate(
            ['user_id' => $user->id, 'chapter_item_id' => $item->id],
            [
                'status' => 'completed', 'best_score' => 100, 'last_score' => 100,
                'attempts_count' => 1, 'completed_at' => now(), 'passed_at' => now(),
            ],
        );
    }

    public function startAttempt(User $user, ChapterItem $item): UserItemProgress
    {
        $this->assertCanAttempt($user, $item);
        $progress = UserItemProgress::firstOrCreate(
            ['user_id' => $user->id, 'chapter_item_id' => $item->id],
            ['status' => 'in_progress'],
        );
        if ($progress->started_at === null) {
            $progress->update(['started_at' => now(), 'status' => $progress->status === 'not_started' ? 'in_progress' : $progress->status]);
        }

        return $progress->fresh();
    }

    public function resetUserAttempts(User $user, ChapterItem $item): void
    {
        DB::transaction(function () use ($user, $item): void {
            AssessmentAttempt::query()->where('user_id', $user->id)->where('chapter_item_id', $item->id)->delete();
            UserItemProgress::query()->where('user_id', $user->id)->where('chapter_item_id', $item->id)->delete();
        });
    }

    /**
     * @param  array<int|string, int|null>  $answers
     */
    public function submitAttempt(User $user, ChapterItem $item, array $answers): AssessmentAttempt
    {
        $this->assertCanAttempt($user, $item);
        $this->assertWithinTimeLimit($user, $item);
        $questions = $item->questions()->with('options')->get();
        abort_if($questions->isEmpty(), 422, 'Belum ada pertanyaan pada evaluasi ini.');

        return DB::transaction(fn (): AssessmentAttempt => $this->recordAttempt($user, $item, $questions, $answers));
    }

    public function canAttempt(User $user, ChapterItem $item): bool
    {
        $count = AssessmentAttempt::query()->where('user_id', $user->id)->where('chapter_item_id', $item->id)->count();
        if ($count > 0 && ! $item->allow_retake) {
            return false;
        }

        return $item->max_attempts === null || $count < $item->max_attempts;
    }

    private function assertCanAttempt(User $user, ChapterItem $item): void
    {
        abort_unless($item->isAssessment(), 422, 'Item ini bukan kuis atau ujian.');
        $lock = $this->progression->lockReason($item, $user);
        abort_if($lock !== null, 403, $lock ?? 'Evaluasi masih terkunci.');
        abort_unless($this->canAttempt($user, $item), 403, 'Kesempatan mengerjakan evaluasi ini sudah habis.');
    }

    private function assertWithinTimeLimit(User $user, ChapterItem $item): void
    {
        if ($item->time_limit_minutes === null) {
            return;
        }
        $progress = UserItemProgress::query()->where('user_id', $user->id)->where('chapter_item_id', $item->id)->first();
        if ($progress?->started_at === null) {
            return;
        }
        $deadline = $progress->started_at->addMinutes($item->time_limit_minutes)->addSeconds(15);
        abort_if(now()->gt($deadline), 422, 'Batas waktu pengerjaan evaluasi telah berakhir.');
    }

    /**
     * @param  Collection<int, AssessmentQuestion>  $questions
     * @param  array<int|string, int|null>  $answers
     */
    private function recordAttempt(User $user, ChapterItem $item, Collection $questions, array $answers): AssessmentAttempt
    {
        $eval = $this->evaluateAnswers($questions, $answers);
        $passed = $this->isPassed($item, $eval['score'], $eval['correct']);
        $attemptNumber = AssessmentAttempt::query()->where('user_id', $user->id)->where('chapter_item_id', $item->id)->count() + 1;
        $existing = UserItemProgress::query()->where('user_id', $user->id)->where('chapter_item_id', $item->id)->first();

        $startedAt = $existing?->started_at ?? now();

        $attempt = AssessmentAttempt::create([
            'user_id' => $user->id, 'chapter_item_id' => $item->id, 'attempt_number' => $attemptNumber,
            'score' => $eval['score'], 'correct_count' => $eval['correct'], 'wrong_count' => $eval['wrong'],
            'total_questions' => $questions->count(), 'is_passed' => $passed,
            'started_at' => $startedAt, 'submitted_at' => now(),
        ]);

        foreach ($eval['rows'] as $row) {
            $attempt->answers()->create($row);
        }
        $this->syncProgress($user, $item, $eval['score'], $passed, $attemptNumber);

        return $attempt->load('answers');
    }

    /**
     * @param  Collection<int, AssessmentQuestion>  $questions
     * @param  array<int|string, int|null>  $answers
     * @return array{score: int, correct: int, wrong: int, rows: array<int, array<string, mixed>>}
     */
    private function evaluateAnswers(Collection $questions, array $answers): array
    {
        $earned = 0;
        $totalPoints = 0;
        $correct = 0;
        $rows = [];

        foreach ($questions as $q) {
            $totalPoints += $q->points;
            $selectedId = isset($answers[$q->id]) ? (int) $answers[$q->id] : null;
            $isCorrect = $q->options->contains(fn (AssessmentOption $o): bool => $o->id === $selectedId && $o->is_correct);
            $correct += $isCorrect ? 1 : 0;
            $earned += $isCorrect ? $q->points : 0;
            $rows[] = ['question_id' => $q->id, 'selected_option_id' => $selectedId, 'is_correct' => $isCorrect];
        }

        return [
            'score' => $totalPoints > 0 ? (int) round(($earned / $totalPoints) * 100) : 0,
            'correct' => $correct,
            'wrong' => $questions->count() - $correct,
            'rows' => $rows,
        ];
    }

    private function isPassed(ChapterItem $item, int $score, int $correctCount): bool
    {
        $scoreOk = $item->passing_score === null || $score >= $item->passing_score;
        $correctOk = $item->min_correct === null || $correctCount >= $item->min_correct;

        return $scoreOk && $correctOk;
    }

    private function syncProgress(User $user, ChapterItem $item, int $score, bool $passed, int $attempts): void
    {
        $existing = UserItemProgress::query()->where('user_id', $user->id)->where('chapter_item_id', $item->id)->first();
        $alreadyPassed = $existing?->status === 'passed';
        $finalPassed = $passed || $alreadyPassed;

        UserItemProgress::updateOrCreate(
            ['user_id' => $user->id, 'chapter_item_id' => $item->id],
            [
                'status' => $finalPassed ? 'passed' : 'failed',
                'best_score' => max($existing?->best_score ?? 0, $score),
                'last_score' => $score,
                'attempts_count' => $attempts,
                'started_at' => null,
                'completed_at' => $finalPassed ? ($existing?->completed_at ?? now()) : $existing?->completed_at,
                'passed_at' => $finalPassed ? ($existing?->passed_at ?? now()) : $existing?->passed_at,
            ],
        );
    }
}
