<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Verdict;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\ContestParticipant;
use App\Models\CourseCertificate;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    public function show(User $user): JsonResponse
    {
        $solved = Submission::query()
            ->where('user_id', $user->id)
            ->where('verdict', Verdict::Accepted)
            ->distinct('problem_id')
            ->count('problem_id');

        return response()->json([
            'user' => new UserResource($user),
            'stats' => [
                'solved_count' => $solved,
                'total_submissions' => Submission::query()->where('user_id', $user->id)->count(),
                'contests_count' => ContestParticipant::query()->where('user_id', $user->id)->count(),
            ],
            'certificates' => CourseCertificate::query()->where('user_id', $user->id)->with('course:id,slug,title')->latest('issued_at')->get()
                ->map(fn (CourseCertificate $c): array => [
                    'certificate_code' => $c->certificate_code, 'course_slug' => $c->course->slug,
                    'course_title' => $c->course->title, 'final_score' => $c->final_score,
                    'issued_at' => $c->issued_at?->toIso8601String(),
                ]),
        ]);
    }
}
