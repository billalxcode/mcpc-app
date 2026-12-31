<?php

namespace App\Http\Controllers;

use App\Services\Leaderboard\LeaderboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LeaderboardController extends Controller
{
    public function __construct(private LeaderboardService $leaderboardService) {}

    public function index(Request $request): Response
    {
        $region = $request->string('region')->value() === 'majalengka' ? 'majalengka' : 'all';

        return Inertia::render('Leaderboard/Index', $this->leaderboardService->buildPayload($region));
    }
}
