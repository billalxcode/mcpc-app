<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use App\Services\Seeder\DataDrivenCatalogImporter;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@mcpc.id'],
            [
                'name' => 'Admin MCPC',
                'username' => 'admin',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'role' => UserRole::Admin,
                'institution' => 'Komunitas MCPC Majalengka',
                'city' => 'Majalengka',
                'is_majalengka_verified' => true,
                'majalengka_verified_at' => now(),
            ],
        );

        app(DataDrivenCatalogImporter::class)->import($admin);
    }
}
