<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Sponsor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SponsorController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Sponsors/Index', [
            'sponsors' => $this->listSponsors(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateSponsor($request);
        $logoPath = $request->hasFile('logo') ? $request->file('logo')->store('sponsors', 'public') : null;

        Sponsor::create([
            'name' => $validated['name'], 'logo_path' => $logoPath,
            'website_url' => $validated['website_url'] ?? null, 'tier' => $validated['tier'],
            'is_active' => true, 'order' => (int) ($validated['order'] ?? 0),
        ]);

        return back()->with('success', 'Sponsor berhasil ditambahkan.');
    }

    public function toggleActive(Sponsor $sponsor): RedirectResponse
    {
        $sponsor->update(['is_active' => ! $sponsor->is_active]);

        return back()->with('success', 'Status sponsor diperbarui.');
    }

    public function destroy(Sponsor $sponsor): RedirectResponse
    {
        if ($sponsor->logo_path) {
            Storage::disk('public')->delete($sponsor->logo_path);
        }
        $sponsor->delete();

        return back()->with('success', 'Sponsor berhasil dihapus.');
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function listSponsors(): Collection
    {
        return Sponsor::query()->orderBy('order')->latest()->get()
            ->map(fn (Sponsor $s): array => [
                'id' => $s->id, 'name' => $s->name,
                'logo_url' => $s->logo_path ? Storage::disk('public')->url($s->logo_path) : null,
                'website_url' => $s->website_url, 'tier' => $s->tier, 'is_active' => $s->is_active, 'order' => $s->order,
            ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateSponsor(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'tier' => ['required', Rule::in(['platinum', 'gold', 'community'])],
            'logo' => ['nullable', 'image', 'max:2048'],
            'order' => ['nullable', 'integer', 'min:0'],
        ]);
    }
}
