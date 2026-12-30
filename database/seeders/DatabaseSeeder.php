<?php

namespace Database\Seeders;

use App\Enums\ScoringType;
use App\Models\Problem;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::factory()->admin()->majalengkaVerified()->create([
            'name' => 'Admin MCPC',
            'username' => 'admin',
            'email' => 'admin@mcpc.id',
            'institution' => 'Komunitas MCPC Majalengka',
        ]);

        User::factory()->majalengkaVerified()->create([
            'name' => 'Peserta Majalengka',
            'username' => 'majalengka_coder',
            'email' => 'peserta@mcpc.id',
            'institution' => 'Universitas Majalengka',
        ]);

        User::factory()->create([
            'name' => 'Peserta Umum',
            'username' => 'guest_coder',
            'email' => 'umum@mcpc.id',
            'institution' => 'Institut Teknologi Bandung',
            'city' => 'Bandung',
        ]);

        Problem::factory()->create([
            'slug' => 'a-plus-b',
            'title' => 'A + B Problem',
            'statement_md' => <<<'MD'
## Deskripsi

Diberikan dua bilangan bulat $A$ dan $B$ ($-10^9 \le A, B \le 10^9$). Keluarkan nilai $A + B$.

## Format Masukan

Satu baris berisi dua bilangan bulat $A$ dan $B$.

## Format Keluaran

Satu baris berisi hasil $A + B$.
MD,
            'scoring_type' => ScoringType::Icpc,
            'author_id' => $admin->id,
        ]);

        Problem::factory()->ioi()->create([
            'slug' => 'jumlah-subtask',
            'title' => 'Penjumlahan Array (Subtask)',
            'statement_md' => <<<'MD'
## Deskripsi

Diberikan $N$ bilangan bulat. Hitung jumlah seluruh bilangan tersebut.
MD,
            'scoring_type' => ScoringType::Ioi,
            'author_id' => $admin->id,
        ]);
    }
}
