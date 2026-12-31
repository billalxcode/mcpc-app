<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\ContestParticipant;
use App\Models\CourseCertificate;
use App\Models\Problem;
use App\Models\Submission;
use App\Models\User;
use App\Services\Submission\SubmissionAnalyticsService;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class UserProfileController extends Controller
{
    public function __construct(private SubmissionAnalyticsService $analytics) {}

    public function show(User $user): Response
    {
        $solvedIds = $this->solvedProblemIds($user);
        $userSubmissions = Submission::query()->where('user_id', $user->id);

        return Inertia::render('Users/Show', [
            'profile' => $this->mapProfile($user, $solvedIds->count()),
            'solvedProblems' => $this->loadSolvedProblems($solvedIds),
            'recentSubmissions' => $this->loadRecentSubmissions($user),
            'verdictStatus' => $this->analytics->buildVerdictStatus($userSubmissions),
            'activityTrend' => $this->analytics->buildActivityTrend($userSubmissions),
            'certificates' => $this->loadCertificates($user),
        ]);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function loadCertificates(User $user): Collection
    {
        return CourseCertificate::query()
            ->where('user_id', $user->id)
            ->with('course:id,slug,title')
            ->latest('issued_at')
            ->get()
            ->map(fn (CourseCertificate $c): array => [
                'certificate_code' => $c->certificate_code,
                'course_slug' => $c->course->slug,
                'course_title' => $c->course->title,
                'final_score' => $c->final_score,
                'issued_at' => $c->issued_at?->toIso8601String(),
            ]);
    }

    /**
     * @return Collection<int, int>
     */
    private function solvedProblemIds(User $user): Collection
    {
        return Submission::query()->where('user_id', $user->id)->where('verdict', Verdict::Accepted)
            ->pluck('problem_id')->unique()->values();
    }

    /**
     * @return array<string, mixed>
     */
    private function mapProfile(User $user, int $solvedCount): array
    {
        return [
            'name' => $user->name,
            'username' => $user->username,
            'role' => $user->role->value,
            'institution' => $user->institution,
            'city' => $user->city,
            'avatar_url' => $user->avatarUrl(),
            'is_majalengka_verified' => $user->is_majalengka_verified,
            'created_at' => $user->created_at?->toIso8601String(),
            'solved_count' => $solvedCount,
            'public_problems_count' => Problem::query()->where('is_public', true)->count(),
            'total_submissions' => Submission::query()->where('user_id', $user->id)->count(),
            'contests_count' => ContestParticipant::query()->where('user_id', $user->id)->count(),
        ];
    }

    /**
     * @param  Collection<int, int>  $solvedIds
     * @return Collection<int, array<string, mixed>>
     */
    private function loadSolvedProblems(Collection $solvedIds): Collection
    {
        return Problem::query()->whereIn('id', $solvedIds)->where('is_public', true)->orderBy('title')
            ->get(['id', 'slug', 'title', 'scoring_type', 'difficulty'])
            ->map(fn (Problem $p): array => [
                'slug' => $p->slug,
                'title' => $p->title,
                'scoring_type' => $p->scoring_type->value,
                'difficulty' => $p->difficulty,
            ]);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function loadRecentSubmissions(User $user): Collection
    {
        return Submission::query()->where('user_id', $user->id)->with('problem:id,slug,title')->latest()->limit(15)->get()
            ->map(fn (Submission $sub): array => [
                'id' => $sub->id, 'problem_slug' => $sub->problem->slug, 'problem_title' => $sub->problem->title,
                'language_code' => $sub->language_code, 'verdict' => $sub->verdict->value,
                'verdict_label' => $sub->verdict->label(), 'score' => $sub->score,
                'max_time_ms' => $sub->max_time_ms, 'max_memory_kb' => $sub->max_memory_kb,
                'created_at' => $sub->created_at?->toIso8601String(),
            ]);
    }
}
