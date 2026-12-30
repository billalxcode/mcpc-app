<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParticipantVerificationController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();

        $participants = User::query()
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($q) use ($search): void {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('username', 'like', "%{$search}%")
                        ->orWhere('institution', 'like', "%{$search}%")
                        ->orWhere('city', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role->value,
                'institution' => $user->institution,
                'city' => $user->city,
                'is_majalengka_verified' => $user->is_majalengka_verified,
                'majalengka_verified_at' => $user->majalengka_verified_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Participants/Index', [
            'participants' => $participants,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function toggleMajalengkaVerification(User $user): RedirectResponse
    {
        $nextStatus = ! $user->is_majalengka_verified;

        $user->update([
            'is_majalengka_verified' => $nextStatus,
            'majalengka_verified_at' => $nextStatus ? now() : null,
        ]);

        $message = $nextStatus
            ? "Peserta {$user->username} berhasil diverifikasi sebagai Majalengka Regional."
            : "Verifikasi Majalengka Regional untuk {$user->username} dicabut.";

        return back()->with('success', $message);
    }
}
