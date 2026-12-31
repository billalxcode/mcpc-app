<?php

namespace App\Http\Resources\Api\V1;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $includeEmail = $request->user('sanctum')?->id === $this->id;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'email' => $this->when($includeEmail, $this->email),
            'role' => $this->role->value,
            'institution' => $this->institution,
            'city' => $this->city,
            'avatar_url' => $this->avatarUrl(),
            'is_majalengka_verified' => $this->is_majalengka_verified,
            'majalengka_verified_at' => $this->majalengka_verified_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
