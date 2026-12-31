<?php

namespace App\Http\Controllers;

use App\Models\Sponsor;
use App\Services\Home\DashboardMetricsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __construct(private DashboardMetricsService $metricsService) {}

    public function index(Request $request): Response
    {
        $sponsors = Sponsor::query()
            ->where('is_active', true)
            ->orderBy('order')
            ->get()
            ->map(fn (Sponsor $sponsor): array => $this->mapSponsor($sponsor));

        return Inertia::render('Home', [
            'dashboard' => $this->metricsService->build($request->user()),
            'sponsors' => $sponsors,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapSponsor(Sponsor $sponsor): array
    {
        return [
            'id' => $sponsor->id,
            'name' => $sponsor->name,
            'logo_url' => $sponsor->logo_path ? Storage::disk('public')->url($sponsor->logo_path) : null,
            'website_url' => $sponsor->website_url,
            'tier' => $sponsor->tier,
        ];
    }
}
