<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class ParticipantVerificationController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();

        return Inertia::render('Admin/Participants/Index', [
            'participants' => $this->queryParticipants($search),
            'filters' => ['search' => $search],
        ]);
    }

    public function toggleMajalengkaVerification(User $user): RedirectResponse
    {
        $nextStatus = ! $user->is_majalengka_verified;
        $user->update(['is_majalengka_verified' => $nextStatus, 'majalengka_verified_at' => $nextStatus ? now() : null]);

        $message = $nextStatus
            ? "Peserta {$user->username} berhasil diverifikasi sebagai Majalengka Regional."
            : "Verifikasi Majalengka Regional untuk {$user->username} dicabut.";

        return back()->with('success', $message);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function queryParticipants(string $search): Collection
    {
        return User::query()
            ->when($search !== '', fn ($q) => $q->where(fn ($sub) => $sub->where('name', 'like', "%{$search}%")->orWhere('username', 'like', "%{$search}%")->orWhere('institution', 'like', "%{$search}%")->orWhere('city', 'like', "%{$search}%")))
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (User $user): array => $this->mapParticipantRow($user));
    }

    /**
     * @return array<string, mixed>
     */
    private function mapParticipantRow(User $user): array
    {
        return [
            'id' => $user->id, 'name' => $user->name, 'username' => $user->username, 'email' => $user->email,
            'role' => $user->role->value, 'institution' => $user->institution, 'city' => $user->city,
            'is_majalengka_verified' => $user->is_majalengka_verified,
            'majalengka_verified_at' => $user->majalengka_verified_at?->toIso8601String(),
        ];
    }
}
