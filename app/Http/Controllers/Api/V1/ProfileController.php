<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Verdict;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\ContestParticipant;
use App\Models\Submission;
use App\Models\User;
use App\Services\Profile\AvatarStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function __construct(private AvatarStorageService $avatarStorage) {}

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'user' => new UserResource($user),
            'stats' => $this->buildUserStats($user),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'institution' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
        ]);
        $user = $request->user();
        $user->update($validated);

        return response()->json(['user' => new UserResource($user->fresh())]);
    }

    public function updateAvatar(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);
        $user = $request->user();
        $this->avatarStorage->replaceAvatar($user, $validated['avatar']);

        return response()->json(['user' => new UserResource($user->fresh())]);
    }

    public function destroyAvatar(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->avatarStorage->removeAvatar($user);

        return response()->json(['user' => new UserResource($user->fresh())]);
    }

    /**
     * @return array<string, int>
     */
    private function buildUserStats(User $user): array
    {
        $solved = Submission::query()
            ->where('user_id', $user->id)
            ->where('verdict', Verdict::Accepted)
            ->distinct('problem_id')
            ->count('problem_id');

        return [
            'solved_count' => $solved,
            'total_submissions' => Submission::query()->where('user_id', $user->id)->count(),
            'contests_count' => ContestParticipant::query()->where('user_id', $user->id)->count(),
        ];
    }
}
