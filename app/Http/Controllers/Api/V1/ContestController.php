<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Contest;
use App\Models\ContestClarification;
use App\Models\ContestProblem;
use App\Services\Contest\ScoreboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContestController extends Controller
{
    public function index(): JsonResponse
    {
        $contests = Contest::query()
            ->where('is_public', true)
            ->withCount(['participants', 'problems'])
            ->orderByDesc('start_at')
            ->get()
            ->map(fn (Contest $c): array => $this->mapSummary($c));

        return response()->json(['data' => $contests]);
    }

    public function show(Request $request, Contest $contest): JsonResponse
    {
        $user = $request->user('sanctum');
        if (! $contest->is_public && ! $user?->isSetterOrAdmin()) {
            abort(404);
        }

        $canSeeProblems = now()->gte($contest->start_at) || ($user !== null && $user->isSetterOrAdmin());
        $contest->loadCount(['participants', 'problems']);

        return response()->json([
            'contest' => $this->mapSummary($contest),
            'problems' => $canSeeProblems ? $contest->problems()->with('problem:id,slug,title,scoring_type,difficulty')->orderBy('order')->get()->map(fn (ContestProblem $cp): array => ['label' => $cp->label, 'slug' => $cp->problem->slug, 'title' => $cp->problem->title]) : [],
        ]);
    }

    public function register(Request $request, Contest $contest): JsonResponse
    {
        if (! $contest->is_public) {
            abort(404);
        }
        $contest->participants()->firstOrCreate(['user_id' => $request->user()->id], ['registered_at' => now()]);

        return response()->json(['message' => 'Anda berhasil terdaftar di kontes ini.']);
    }

    public function startVirtual(Request $request, Contest $contest): JsonResponse
    {
        if (! $contest->is_public || now()->lte($contest->end_at)) {
            abort(403, 'Virtual contest hanya tersedia setelah kontes selesai.');
        }
        $participant = $contest->participants()->firstOrCreate(['user_id' => $request->user()->id], ['registered_at' => now()]);
        if ($participant->virtual_started_at === null) {
            $participant->update(['virtual_started_at' => now()]);
        }

        return response()->json(['message' => 'Sesi Virtual Contest dimulai.', 'virtual_started_at' => $participant->virtual_started_at?->toIso8601String()]);
    }

    public function scoreboard(Request $request, Contest $contest, ScoreboardService $scoreboardService): JsonResponse
    {
        $user = $request->user('sanctum');
        if (! $contest->is_public && ! $user?->isSetterOrAdmin()) {
            abort(404);
        }

        $region = $request->string('region')->value() === 'majalengka' ? 'majalengka' : 'all';
        $unfrozen = $user !== null && $user->isSetterOrAdmin() && $request->boolean('unfrozen');

        return response()->json([
            'contest' => ['id' => $contest->id, 'slug' => $contest->slug, 'title' => $contest->title, 'type' => $contest->type->value],
            'region' => $region,
            'scoreboard' => $scoreboardService->build($contest, $region, $unfrozen),
        ]);
    }

    public function storeClarification(Request $request, Contest $contest): JsonResponse
    {
        $validated = $request->validate(['problem_id' => ['nullable', 'integer', 'exists:problems,id'], 'question' => ['required', 'string', 'max:2000']]);
        $clarification = $contest->clarifications()->create(['problem_id' => $validated['problem_id'] ?? null, 'user_id' => $request->user()->id, 'question' => $validated['question'], 'is_public' => false]);

        return response()->json(['clarification' => $clarification], 201);
    }

    public function answerClarification(Request $request, Contest $contest, ContestClarification $clarification): JsonResponse
    {
        if (! $request->user()->isSetterOrAdmin()) {
            abort(403);
        }
        $validated = $request->validate(['answer' => ['required', 'string', 'max:4000'], 'is_public' => ['boolean']]);
        $clarification->update(['answer' => $validated['answer'], 'is_public' => $validated['is_public'] ?? false, 'answered_by' => $request->user()->id, 'answered_at' => now()]);

        return response()->json(['clarification' => $clarification->fresh()]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapSummary(Contest $contest): array
    {
        return [
            'id' => $contest->id, 'slug' => $contest->slug, 'title' => $contest->title,
            'type' => $contest->type->value, 'status' => $contest->status(),
            'start_at' => $contest->start_at->toIso8601String(), 'end_at' => $contest->end_at->toIso8601String(),
            'participants_count' => $contest->participants_count ?? 0, 'problems_count' => $contest->problems_count ?? 0,
        ];
    }
}
