<?php

namespace App\Services\Submission;

use App\Enums\Verdict;
use App\Jobs\JudgeSubmissionJob;
use App\Models\Contest;
use App\Models\ContestParticipant;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class SubmissionCreationService
{
    public function createAndDispatch(
        User $user,
        Problem $problem,
        string $languageCode,
        string $sourceCode,
        ?int $contestId,
    ): Submission {
        if ($contestId !== null) {
            $this->assertCanSubmitToContest($user, $problem, $contestId);
        }

        $submission = Submission::create([
            'user_id' => $user->id, 'problem_id' => $problem->id, 'contest_id' => $contestId,
            'language_code' => $languageCode, 'source_code' => $sourceCode,
            'verdict' => Verdict::Pending, 'score' => 0,
        ]);

        JudgeSubmissionJob::dispatch($submission);

        return $submission;
    }

    private function assertCanSubmitToContest(User $user, Problem $problem, int $contestId): void
    {
        $contest = Contest::findOrFail($contestId);
        if (! $contest->problems()->where('problem_id', $problem->id)->exists()) {
            abort(404);
        }
        if ($user->isSetterOrAdmin()) {
            return;
        }
        $participant = $contest->participants()->where('user_id', $user->id)->first();
        if (! $participant) {
            throw ValidationException::withMessages(['source_code' => 'Anda harus terdaftar di kontes untuk mengirim solusi.']);
        }
        if (! $this->isWithinAllowedWindow($contest, $participant)) {
            throw ValidationException::withMessages(['source_code' => 'Kontes tidak sedang berlangsung.']);
        }
    }

    private function isWithinAllowedWindow(Contest $contest, ContestParticipant $participant): bool
    {
        $now = now();
        if ($now->gte($contest->start_at) && $now->lte($contest->end_at)) {
            return true;
        }
        if ($participant->virtual_started_at === null) {
            return false;
        }
        $duration = max(0, $contest->start_at->diffInSeconds($contest->end_at));

        return $now->gte($participant->virtual_started_at)
            && $now->lte($participant->virtual_started_at->copy()->addSeconds($duration));
    }
}
