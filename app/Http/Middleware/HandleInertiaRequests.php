<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\Notification\UserNotificationService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function __construct(private UserNotificationService $notifications) {}

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => ['user' => $this->mapAuthUser($request->user())],
            'notifications' => fn (): array => $this->notifications->forUser($request->user()),
            'flash' => [
                'success' => fn (): ?string => $request->session()->get('success'),
                'error' => fn (): ?string => $request->session()->get('error'),
            ],
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function mapAuthUser(?User $user): ?array
    {
        if (! $user) {
            return null;
        }

        return [
            'id' => $user->id, 'name' => $user->name, 'username' => $user->username, 'email' => $user->email,
            'role' => $user->role->value, 'institution' => $user->institution, 'city' => $user->city,
            'avatar_url' => $user->avatarUrl(), 'is_majalengka_verified' => $user->is_majalengka_verified,
        ];
    }
}
