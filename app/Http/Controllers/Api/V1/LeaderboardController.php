<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\Leaderboard\LeaderboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaderboardController extends Controller
{
    public function __construct(private LeaderboardService $leaderboardService) {}

    public function index(Request $request): JsonResponse
    {
        $region = $request->string('region')->value() === 'majalengka' ? 'majalengka' : 'all';

        return response()->json($this->leaderboardService->buildPayload($region));
    }
}
