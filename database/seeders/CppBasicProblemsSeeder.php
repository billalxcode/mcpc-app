<?php

namespace Database\Seeders;

use App\Enums\ScoringType;
use App\Models\Problem;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class CppBasicProblemsSeeder extends Seeder
{
    /**
     * @return array<string, Problem>
     */
    public function seedForAuthor(User $author): array
    {
        $seeded = [];
        foreach ($this->problemDefinitions() as $def) {
            $seeded[$def['slug']] = $this->upsertProblem($author, $def);
        }

        return $seeded;
    }

    /**
     * @param  array<string, mixed>  $def
     */
    private function upsertProblem(User $author, array $def): Problem
    {
        $problem = Problem::updateOrCreate(
            ['slug' => $def['slug']],
            [
                'title' => $def['title'],
                'statement_md' => $def['statement_md'],
                'time_limit_ms' => 1000,
                'memory_limit_kb' => 262144,
                'scoring_type' => ScoringType::Icpc,
                'difficulty' => $def['difficulty'],
                'tags' => $def['tags'],
                'is_public' => true,
                'author_id' => $author->id,
            ],
        );

        if ($problem->testCases()->count() === 0) {
            $this->seedCases($problem, $def['cases']);
        }

        return $problem;
    }

    /**
     * @param  array<int, array{in: string, out: string, sample: bool}>  $cases
     */
    private function seedCases(Problem $problem, array $cases): void
    {
        foreach ($cases as $idx => $case) {
            $order = $idx + 1;
            $inPath = "test-cases/{$problem->id}/{$order}.in";
            $outPath = "test-cases/{$problem->id}/{$order}.out";
            Storage::disk('local')->put($inPath, $case['in']."\n");
            Storage::disk('local')->put($outPath, $case['out']."\n");
            $problem->testCases()->create([
                'input_path' => $inPath,
                'output_path' => $outPath,
                'is_sample' => $case['sample'],
                'order' => $order,
            ]);
        }
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function problemDefinitions(): array
    {
        return [
            [
                'slug' => 'luas-keliling-persegi-panjang',
                'title' => 'Luas & Keliling Persegi Panjang',
                'difficulty' => 'easy',
                'tags' => ['dasar', 'operator'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan panjang $P$ dan lebar $L$ ($1 \le P, L \le 10^9$) dari sebuah persegi panjang. Hitung luas dan kelilingnya.

## Format Masukan

Satu baris berisi dua bilangan bulat $P$ dan $L$.

## Format Keluaran

Satu baris berisi dua bilangan bulat: luas dan keliling, dipisahkan satu spasi.
MD,
                'cases' => [
                    ['in' => '5 3', 'out' => '15 16', 'sample' => true],
                    ['in' => '1000000000 1000000000', 'out' => '1000000000000000000 4000000000', 'sample' => false],
                ],
            ],
            [
                'slug' => 'ganjil-genap-nol',
                'title' => 'Ganjil, Genap, atau Nol',
                'difficulty' => 'easy',
                'tags' => ['dasar', 'percabangan'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan sebuah bilangan bulat $N$ ($-10^9 \le N \le 10^9$). Tentukan apakah $N$ bernilai `NOL`, `GENAP`, atau `GANJIL`.

## Format Masukan

Satu baris berisi bilangan bulat $N$.

## Format Keluaran

Cetak `NOL` jika $N = 0$, `GENAP` jika habis dibagi 2, atau `GANJIL` selain itu.
MD,
                'cases' => [
                    ['in' => '7', 'out' => 'GANJIL', 'sample' => true],
                    ['in' => '0', 'out' => 'NOL', 'sample' => false],
                    ['in' => '-12', 'out' => 'GENAP', 'sample' => false],
                ],
            ],
            [
                'slug' => 'jumlah-deret',
                'title' => 'Jumlah Deret 1 sampai N',
                'difficulty' => 'easy',
                'tags' => ['dasar', 'perulangan'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan bilangan bulat positif $N$ ($1 \le N \le 10^6$). Hitung hasil penjumlahan $1 + 2 + \dots + N$.

## Format Masukan

Satu baris berisi bilangan bulat $N$.

## Format Keluaran

Satu baris berisi total jumlah deret tersebut.
MD,
                'cases' => [
                    ['in' => '5', 'out' => '15', 'sample' => true],
                    ['in' => '1000000', 'out' => '500000500000', 'sample' => false],
                ],
            ],
            [
                'slug' => 'maksimum-minimum',
                'title' => 'Nilai Maksimum & Minimum',
                'difficulty' => 'easy',
                'tags' => ['array', 'vector'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan $N$ bilangan bulat ($1 \le N \le 10^5$, $-10^9 \le A_i \le 10^9$). Temukan nilai maksimum dan minimumnya.

## Format Masukan

Baris pertama berisi $N$. Baris kedua berisi $N$ bilangan bulat dipisahkan spasi.

## Format Keluaran

Satu baris berisi dua bilangan: nilai maksimum lalu nilai minimum.
MD,
                'cases' => [
                    ['in' => "5\n4 -2 9 1 7", 'out' => '9 -2', 'sample' => true],
                    ['in' => "1\n-1000000000", 'out' => '-1000000000 -1000000000', 'sample' => false],
                ],
            ],
            [
                'slug' => 'cek-palindrom',
                'title' => 'Cek Palindrom',
                'difficulty' => 'easy',
                'tags' => ['string', 'dasar'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan sebuah kata $S$ yang hanya terdiri dari huruf kecil (`a`-`z`) dengan panjang $1 \le |S| \le 1000$. Periksa apakah $S$ merupakan palindrom (sama jika dibaca dari depan maupun belakang).

## Format Masukan

Satu baris berisi string $S$.

## Format Keluaran

Cetak `YA` jika palindrom, atau `TIDAK` jika bukan.
MD,
                'cases' => [
                    ['in' => 'katak', 'out' => 'YA', 'sample' => true],
                    ['in' => 'majalengka', 'out' => 'TIDAK', 'sample' => false],
                ],
            ],
            [
                'slug' => 'faktorial-modulo',
                'title' => 'Faktorial Modulo',
                'difficulty' => 'easy',
                'tags' => ['fungsi', 'rekursi', 'math'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan bilangan bulat $N$ ($0 \le N \le 10^5$). Hitung nilai $N! \bmod 1000000007$.

## Format Masukan

Satu baris berisi bilangan bulat $N$.

## Format Keluaran

Satu baris berisi nilai $N! \bmod 10^9 + 7$.
MD,
                'cases' => [
                    ['in' => '5', 'out' => '120', 'sample' => true],
                    ['in' => '0', 'out' => '1', 'sample' => false],
                    ['in' => '20', 'out' => '146326063', 'sample' => false],
                ],
            ],
            [
                'slug' => 'urutkan-bilangan',
                'title' => 'Urutkan Bilangan',
                'difficulty' => 'easy',
                'tags' => ['sorting', 'stl'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan $N$ bilangan bulat ($1 \le N \le 10^5$). Urutkan seluruh bilangan tersebut dari terkecil ke terbesar.

## Format Masukan

Baris pertama berisi $N$. Baris kedua berisi $N$ bilangan bulat.

## Format Keluaran

Satu baris berisi $N$ bilangan terurut dipisahkan spasi.
MD,
                'cases' => [
                    ['in' => "5\n5 1 4 2 8", 'out' => '1 2 4 5 8', 'sample' => true],
                    ['in' => "3\n-3 0 -10", 'out' => '-10 -3 0', 'sample' => false],
                ],
            ],
        ];
    }
}
