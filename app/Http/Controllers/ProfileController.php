<?php

namespace App\Http\Controllers;

use App\Enums\Verdict;
use App\Models\ContestParticipant;
use App\Models\Submission;
use App\Models\User;
use App\Services\Submission\SubmissionAnalyticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(private SubmissionAnalyticsService $analytics) {}

    public function edit(Request $request): Response
    {
        $user = $request->user();
        $submissions = Submission::query()->where('user_id', $user->id);

        return Inertia::render('Profile/Edit', [
            'profile' => $this->mapProfile($user),
            'verdictStatus' => $this->analytics->buildVerdictStatus($submissions),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'institution' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
        ]);
        $request->user()->update($validated);

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    /**
     * @return array<string, mixed>
     */
    private function mapProfile(User $user): array
    {
        return [
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role->value,
            'institution' => $user->institution,
            'city' => $user->city,
            'is_majalengka_verified' => $user->is_majalengka_verified,
            'majalengka_verified_at' => $user->majalengka_verified_at?->toIso8601String(),
            'created_at' => $user->created_at?->toIso8601String(),
            'solved_count' => $this->countSolved($user),
            'total_submissions' => Submission::query()->where('user_id', $user->id)->count(),
            'contests_count' => ContestParticipant::query()->where('user_id', $user->id)->count(),
        ];
    }

    private function countSolved(User $user): int
    {
        return Submission::query()
            ->where('user_id', $user->id)
            ->where('verdict', Verdict::Accepted)
            ->distinct('problem_id')
            ->count('problem_id');
    }
}
