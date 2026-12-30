<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'profile' => $this->mapProfile($request->user()),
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
            'name' => $user->name, 'username' => $user->username, 'email' => $user->email,
            'institution' => $user->institution, 'city' => $user->city,
            'is_majalengka_verified' => $user->is_majalengka_verified,
            'majalengka_verified_at' => $user->majalengka_verified_at?->toIso8601String(),
        ];
    }
}
