<?php

namespace App\Services\Profile;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class AvatarStorageService
{
    public function replaceAvatar(User $user, UploadedFile $file): void
    {
        $oldPath = $user->avatar_path;
        $newPath = Storage::disk('public')->putFile('avatars', $file);
        $user->update(['avatar_path' => $newPath]);

        if ($oldPath) {
            Storage::disk('public')->delete($oldPath);
        }
    }

    public function removeAvatar(User $user): void
    {
        $oldPath = $user->avatar_path;
        $user->update(['avatar_path' => null]);

        if ($oldPath) {
            Storage::disk('public')->delete($oldPath);
        }
    }
}
