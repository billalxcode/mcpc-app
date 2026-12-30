<?php

namespace Database\Seeders;

use App\Enums\ContestType;
use App\Enums\ScoringType;
use App\Enums\UserRole;
use App\Models\Contest;
use App\Models\Course;
use App\Models\Problem;
use App\Models\Sponsor;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $password = Hash::make('password');

        $admin = User::firstOrCreate(
            ['email' => 'admin@mcpc.id'],
            [
                'name' => 'Admin MCPC',
                'username' => 'admin',
                'password' => $password,
                'email_verified_at' => now(),
                'role' => UserRole::Admin,
                'institution' => 'Komunitas MCPC Majalengka',
                'city' => 'Majalengka',
                'is_majalengka_verified' => true,
                'majalengka_verified_at' => now(),
            ],
        );

        $mjlUser = User::firstOrCreate(
            ['email' => 'peserta@mcpc.id'],
            [
                'name' => 'Peserta Majalengka',
                'username' => 'majalengka_coder',
                'password' => $password,
                'email_verified_at' => now(),
                'role' => UserRole::Participant,
                'institution' => 'Universitas Majalengka',
                'city' => 'Majalengka',
                'is_majalengka_verified' => true,
                'majalengka_verified_at' => now(),
            ],
        );

        $guestUser = User::firstOrCreate(
            ['email' => 'umum@mcpc.id'],
            [
                'name' => 'Peserta Umum',
                'username' => 'guest_coder',
                'password' => $password,
                'email_verified_at' => now(),
                'role' => UserRole::Participant,
                'institution' => 'Institut Teknologi Bandung',
                'city' => 'Bandung',
                'is_majalengka_verified' => false,
            ],
        );

        $problemA = $this->seedAPlusB($admin);
        $problemB = $this->seedArraySum($admin);

        $this->seedCourse($problemA, $problemB);
        $this->seedContests($problemA, $problemB, $mjlUser, $guestUser);
        $this->seedSponsors();
    }

    protected function seedAPlusB(User $author): Problem
    {
        $problem = Problem::updateOrCreate(
            ['slug' => 'a-plus-b'],
            [
                'title' => 'A + B Problem',
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan dua bilangan bulat $A$ dan $B$ ($-10^9 \le A, B \le 10^9$). Keluarkan nilai $A + B$.

## Format Masukan

Satu baris berisi dua bilangan bulat $A$ dan $B$.

## Format Keluaran

Satu baris berisi hasil $A + B$.
MD,
                'time_limit_ms' => 1000,
                'memory_limit_kb' => 262144,
                'scoring_type' => ScoringType::Icpc,
                'difficulty' => 'easy',
                'tags' => ['dasar', 'math'],
                'is_public' => true,
                'author_id' => $author->id,
            ],
        );

        if ($problem->testCases()->count() === 0) {
            $this->createTestCase($problem, null, '2 3', '5', true, 1);
            $this->createTestCase($problem, null, '-10 25', '15', false, 2);
            $this->createTestCase($problem, null, '1000000000 1000000000', '2000000000', false, 3);
        }

        return $problem;
    }

    protected function seedArraySum(User $author): Problem
    {
        $problem = Problem::updateOrCreate(
            ['slug' => 'jumlah-subtask'],
            [
                'title' => 'Penjumlahan Array (Subtask)',
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan $N$ bilangan bulat $A_1, A_2, \dots, A_N$. Hitung jumlah seluruh bilangan tersebut.

## Batasan
- **Subtask 1 (40 poin):** $1 \le N \le 10$, $1 \le A_i \le 100$.
- **Subtask 2 (60 poin):** $1 \le N \le 10^5$, $1 \le A_i \le 10^9$.

## Format Masukan

Baris pertama berisi bilangan bulat $N$. Baris kedua berisi $N$ bilangan bulat dipisahkan spasi.

## Format Keluaran

Satu baris berisi jumlah seluruh elemen.
MD,
                'time_limit_ms' => 1000,
                'memory_limit_kb' => 262144,
                'scoring_type' => ScoringType::Ioi,
                'difficulty' => 'medium',
                'tags' => ['array', 'subtask'],
                'is_public' => true,
                'author_id' => $author->id,
            ],
        );

        if ($problem->subtasks()->count() === 0) {
            $st1 = $problem->subtasks()->create(['name' => 'Subtask 1 (N <= 10)', 'points' => 40, 'order' => 1]);
            $st2 = $problem->subtasks()->create(['name' => 'Subtask 2 (N <= 10^5)', 'points' => 60, 'order' => 2]);

            $this->createTestCase($problem, $st1->id, "3\n1 2 3", '6', true, 1);
            $this->createTestCase($problem, $st1->id, "1\n42", '42', false, 2);
            $this->createTestCase($problem, $st2->id, "5\n10 20 30 40 50", '150', false, 3);
        }

        return $problem;
    }

    protected function createTestCase(
        Problem $problem,
        ?int $subtaskId,
        string $input,
        string $output,
        bool $isSample,
        int $order,
    ): void {
        $dir = "test-cases/{$problem->id}";
        $inPath = "{$dir}/{$order}.in";
        $outPath = "{$dir}/{$order}.out";

        Storage::disk('local')->put($inPath, $input."\n");
        Storage::disk('local')->put($outPath, $output."\n");

        $problem->testCases()->create([
            'subtask_id' => $subtaskId,
            'input_path' => $inPath,
            'output_path' => $outPath,
            'is_sample' => $isSample,
            'order' => $order,
        ]);
    }

    protected function seedCourse(Problem $problemA, Problem $problemB): void
    {
        $course = Course::updateOrCreate(
            ['slug' => 'pemrograman-dasar'],
            [
                'title' => 'Pemrograman Dasar C++',
                'description_md' => 'Kurikulum pengenalan algoritma dan C++ untuk pemula menuju kompetisi.',
                'order' => 1,
                'is_published' => true,
            ],
        );

        if ($course->chapters()->count() > 0) {
            return;
        }

        $ch1 = $course->chapters()->create([
            'slug' => 'pendahuluan',
            'title' => 'Pengenalan & Input/Output',
            'order' => 1,
        ]);

        $ch1->items()->create([
            'title' => 'Struktur Program C++',
            'type' => 'lesson',
            'content_md' => <<<'MD'
## Struktur Dasar C++

Untuk membaca dua bilangan bulat dan mencetak jumlahnya:

```cpp
#include <iostream>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    cout << a + b << "\n";
    return 0;
}
```
MD,
            'order' => 1,
        ]);

        $ch1->items()->create([
            'title' => 'Latihan: A + B Problem',
            'type' => 'problem',
            'problem_id' => $problemA->id,
            'order' => 2,
        ]);

        $ch2 = $course->chapters()->create([
            'slug' => 'perulangan-array',
            'title' => 'Perulangan & Array',
            'order' => 2,
        ]);

        $ch2->items()->create([
            'title' => 'Menghitung Jumlah Elemen dengan Loop',
            'type' => 'lesson',
            'content_md' => <<<'MD'
## Perulangan & Tipe Data 64-bit

Jika $N \le 10^5$ dan $A_i \le 10^9$, maka total penjumlahan bisa mencapai $10^{14}$. Gunakan `long long` agar tidak terjadi *integer overflow*.
MD,
            'order' => 1,
        ]);

        $ch2->items()->create([
            'title' => 'Latihan: Penjumlahan Array (Subtask)',
            'type' => 'problem',
            'problem_id' => $problemB->id,
            'order' => 2,
        ]);
    }

    protected function seedContests(Problem $problemA, Problem $problemB, User $mjlUser, User $guestUser): void
    {
        $running = Contest::updateOrCreate(
            ['slug' => 'mcpc-open-round-1'],
            [
                'title' => 'MCPC Open Round #1',
                'description_md' => 'Kontes pembuka komunitas pemrograman kompetitif Majalengka (Format ICPC).',
                'type' => ContestType::Icpc,
                'start_at' => now()->subMinutes(15),
                'end_at' => now()->addHours(3),
                'freeze_at' => now()->addHours(2),
                'is_public' => true,
            ],
        );

        $running->problems()->firstOrCreate(['problem_id' => $problemA->id], ['label' => 'A', 'order' => 1]);
        $running->problems()->firstOrCreate(['problem_id' => $problemB->id], ['label' => 'B', 'order' => 2]);
        $running->participants()->firstOrCreate(['user_id' => $mjlUser->id], ['registered_at' => now()]);
        $running->participants()->firstOrCreate(['user_id' => $guestUser->id], ['registered_at' => now()]);

        $upcoming = Contest::updateOrCreate(
            ['slug' => 'mcpc-osn-simulasi'],
            [
                'title' => 'MCPC Simulasi OSN/IOI',
                'description_md' => 'Simulasi kompetisi berbasis subtask (skor parsial).',
                'type' => ContestType::Ioi,
                'start_at' => now()->addDays(2),
                'end_at' => now()->addDays(2)->addHours(4),
                'freeze_at' => null,
                'is_public' => true,
            ],
        );

        $upcoming->problems()->firstOrCreate(['problem_id' => $problemB->id], ['label' => 'A', 'order' => 1]);
    }

    protected function seedSponsors(): void
    {
        Sponsor::firstOrCreate(
            ['name' => 'Komunitas MCPC Majalengka'],
            ['website_url' => 'https://mcpc.id', 'tier' => 'platinum', 'is_active' => true, 'order' => 1],
        );

        Sponsor::firstOrCreate(
            ['name' => 'Majalengka Tech Hub'],
            ['website_url' => 'https://majalengkakab.go.id', 'tier' => 'community', 'is_active' => true, 'order' => 2],
        );
    }
}
