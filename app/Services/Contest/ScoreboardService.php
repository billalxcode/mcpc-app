<?php

namespace App\Services\Contest;

use App\Enums\ContestType;
use App\Enums\Verdict;
use App\Models\Contest;
use App\Models\ContestParticipant;
use App\Models\ContestProblem;
use App\Models\Submission;
use Illuminate\Support\Collection;

class ScoreboardService
{
    /**
     * Build the scoreboard payload for a contest.
     *
     * @return array{
     *     is_frozen: bool,
     *     problems: array<int, array{id: int, label: string, title: string, slug: string}>,
     *     rows: array<int, array<string, mixed>>,
     * }
     */
    public function build(Contest $contest, string $region = 'all', bool $includeFrozen = false): array
    {
        $contest->loadMissing(['problems.problem:id,slug,title', 'participants.user:id,name,username,institution,is_majalengka_verified']);

        $now = now();
        $isFrozen = ! $includeFrozen
            && $contest->freeze_at !== null
            && $now->greaterThanOrEqualTo($contest->freeze_at)
            && $now->lessThan($contest->end_at);

        $cutoffTime = $isFrozen ? $contest->freeze_at : $contest->end_at;

        $participants = $contest->participants->filter(function (ContestParticipant $participant) use ($region): bool {
            if (! $participant->user) {
                return false;
            }

            if ($region === 'majalengka') {
                return $participant->user->is_majalengka_verified;
            }

            return true;
        });

        $contestProblems = $contest->problems->values();
        $problemIds = $contestProblems->pluck('problem_id')->all();
        $participantUserIds = $participants->pluck('user_id')->all();

        $submissions = Submission::query()
            ->where('contest_id', $contest->id)
            ->whereIn('user_id', $participantUserIds)
            ->whereIn('problem_id', $problemIds)
            ->where('created_at', '>=', $contest->start_at)
            ->where('created_at', '<', $cutoffTime)
            ->orderBy('created_at')
            ->get()
            ->groupBy('user_id');

        $rows = [];

        foreach ($participants as $participant) {
            $user = $participant->user;
            $userSubmissions = ($submissions->get($user->id) ?? collect())->groupBy('problem_id');

            if ($contest->type === ContestType::Icpc) {
                $rows[] = $this->buildIcpcRow($contest, $user, $contestProblems, $userSubmissions);
            } else {
                $rows[] = $this->buildIoiRow($user, $contestProblems, $userSubmissions);
            }
        }

        usort($rows, function (array $a, array $b) use ($contest): int {
            if ($contest->type === ContestType::Icpc) {
                if ($a['solved_count'] !== $b['solved_count']) {
                    return $b['solved_count'] <=> $a['solved_count'];
                }
                if ($a['total_penalty'] !== $b['total_penalty']) {
                    return $a['total_penalty'] <=> $b['total_penalty'];
                }
            } else {
                if ($a['total_score'] !== $b['total_score']) {
                    return $b['total_score'] <=> $a['total_score'];
                }
            }

            return strcmp((string) $a['username'], (string) $b['username']);
        });

        $rankedRows = array_values(array_map(function (array $row, int $index): array {
            $row['rank'] = $index + 1;

            return $row;
        }, $rows, array_keys($rows)));

        return [
            'is_frozen' => $isFrozen,
            'problems' => $contestProblems->map(fn (ContestProblem $cp): array => [
                'id' => $cp->problem_id,
                'label' => $cp->label,
                'title' => $cp->problem?->title ?? '',
                'slug' => $cp->problem?->slug ?? '',
            ])->all(),
            'rows' => $rankedRows,
        ];
    }

    /**
     * @param  Collection<int, ContestProblem>  $contestProblems
     * @param  Collection<int, Collection<int, Submission>>  $userSubmissions
     * @return array<string, mixed>
     */
    protected function buildIcpcRow(Contest $contest, $user, $contestProblems, $userSubmissions): array
    {
        $solvedCount = 0;
        $totalPenalty = 0;
        $cells = [];

        foreach ($contestProblems as $cp) {
            $subs = $userSubmissions->get($cp->problem_id) ?? collect();
            $wrongAttempts = 0;
            $solved = false;
            $acMinutes = 0;

            foreach ($subs as $sub) {
                if ($sub->verdict === Verdict::Pending || $sub->verdict === Verdict::Judging || $sub->verdict === Verdict::CompilationError) {
                    continue;
                }

                if ($sub->verdict === Verdict::Accepted) {
                    $solved = true;
                    $acMinutes = (int) floor($contest->start_at->diffInMinutes($sub->created_at));
                    break;
                }

                $wrongAttempts++;
            }

            if ($solved) {
                $solvedCount++;
                $totalPenalty += $acMinutes + ($wrongAttempts * 20);
            }

            $cells[$cp->label] = [
                'solved' => $solved,
                'attempts' => $solved ? $wrongAttempts + 1 : $wrongAttempts,
                'wrong_attempts' => $wrongAttempts,
                'ac_minutes' => $solved ? $acMinutes : null,
                'score' => $solved ? 100 : 0,
            ];
        }

        return [
            'user_id' => $user->id,
            'username' => $user->username,
            'name' => $user->name,
            'institution' => $user->institution,
            'is_majalengka_verified' => $user->is_majalengka_verified,
            'solved_count' => $solvedCount,
            'total_penalty' => $totalPenalty,
            'total_score' => $solvedCount * 100,
            'cells' => $cells,
        ];
    }

    /**
     * @param  Collection<int, ContestProblem>  $contestProblems
     * @param  Collection<int, Collection<int, Submission>>  $userSubmissions
     * @return array<string, mixed>
     */
    protected function buildIoiRow($user, $contestProblems, $userSubmissions): array
    {
        $totalScore = 0;
        $cells = [];

        foreach ($contestProblems as $cp) {
            $subs = $userSubmissions->get($cp->problem_id) ?? collect();
            $maxScore = 0;
            $attempts = 0;

            foreach ($subs as $sub) {
                $attempts++;
                if ($sub->score > $maxScore) {
                    $maxScore = $sub->score;
                }
            }

            $totalScore += $maxScore;

            $cells[$cp->label] = [
                'solved' => $maxScore >= 100,
                'attempts' => $attempts,
                'wrong_attempts' => 0,
                'ac_minutes' => null,
                'score' => $maxScore,
            ];
        }

        return [
            'user_id' => $user->id,
            'username' => $user->username,
            'name' => $user->name,
            'institution' => $user->institution,
            'is_majalengka_verified' => $user->is_majalengka_verified,
            'solved_count' => 0,
            'total_penalty' => 0,
            'total_score' => $totalScore,
            'cells' => $cells,
        ];
    }
}
