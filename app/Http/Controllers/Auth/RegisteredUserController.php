<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $this->createParticipant($this->validateRegistration($request));
        event(new Registered($user));
        Auth::login($user);

        return redirect()->route('home')->with('success', 'Akun berhasil dibuat. Selamat datang di MCPC!');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateRegistration(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'min:3', 'max:32', 'alpha_dash', 'unique:users,username'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'institution' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function createParticipant(array $validated): User
    {
        return User::create([
            'name' => $validated['name'], 'username' => $validated['username'], 'email' => $validated['email'],
            'institution' => $validated['institution'] ?? null, 'city' => $validated['city'] ?? null,
            'role' => UserRole::Participant, 'password' => $validated['password'],
        ]);
    }
}
