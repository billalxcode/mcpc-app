<?php

namespace Database\Seeders;

use App\Enums\ScoringType;
use App\Models\AssessmentQuestion;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Models\Problem;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class CompetitiveProgrammingCourseSeeder extends Seeder
{
    public function seedForAuthor(User $author): void
    {
        $problems = $this->seedTrackProblems($author);

        $course = Course::updateOrCreate(
            ['slug' => 'pemrograman-kompetitif-dasar'],
            [
                'title' => 'Pemrograman Kompetitif Dasar',
                'description_md' => 'Track lanjutan algoritma kompetisi: analisis kompleksitas Big-O, Prefix Sum, Binary Search, Greedy, Two Pointers, Graf BFS, dan Dynamic Programming dasar.',
                'order' => 2,
                'is_published' => true,
            ],
        );

        foreach ($this->chapters($problems) as $idx => $def) {
            $this->upsertChapter($course, $def, $idx + 1);
        }
    }

    /**
     * @return array<string, Problem>
     */
    private function seedTrackProblems(User $author): array
    {
        $defs = [
            [
                'slug' => 'jumlah-rentang-prefix-sum',
                'title' => 'Jumlah Rentang (Prefix Sum)',
                'difficulty' => 'medium',
                'tags' => ['prefix-sum', 'array'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan array $N$ bilangan ($1 \le N \le 10^5$) dan $Q$ query ($1 \le Q \le 10^5$). Setiap query meminta jumlah elemen dari indeks $L$ sampai $R$ ($1$-indexed).

## Format Masukan

Baris 1: $N$ dan $Q$. Baris 2: $N$ bilangan bulat. $Q$ baris berikutnya: $L$ dan $R$.

## Format Keluaran

Untuk setiap query, cetak jumlah elemen pada rentang $[L, R]$.
MD,
                'cases' => [
                    ['in' => "5 2\n2 4 1 3 5\n1 3\n2 5", 'out' => "7\n13", 'sample' => true],
                    ['in' => "3 1\n10 20 30\n2 2", 'out' => '20', 'sample' => false],
                ],
            ],
            [
                'slug' => 'cari-posisi-bilangan',
                'title' => 'Cari Posisi Bilangan (Binary Search)',
                'difficulty' => 'medium',
                'tags' => ['binary-search'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan $N$ bilangan terurut menaik dan $Q$ bilangan target $X$. Cetak indeks $1$-based kemunculan pertama $X$, atau `-1` jika tidak ditemukan.

## Format Masukan

Baris 1: $N$ dan $Q$. Baris 2: $N$ bilangan terurut. Baris 3: $Q$ bilangan target.

## Format Keluaran

Cetak jawaban untuk tiap target dalam baris terpisah.
MD,
                'cases' => [
                    ['in' => "5 2\n1 3 3 7 9\n3\n4", 'out' => "2\n-1", 'sample' => true],
                ],
            ],
            [
                'slug' => 'pasangan-jumlah-target',
                'title' => 'Pasangan Jumlah Target',
                'difficulty' => 'medium',
                'tags' => ['two-pointers', 'greedy'],
                'statement_md' => <<<'MD'
## Deskripsi

Diberikan $N$ bilangan terurut menaik dan target $K$. Tentukan apakah ada dua indeks berbeda $(i, j)$ sehingga $A_i + A_j = K$.

## Format Masukan

Baris 1: $N$ dan $K$. Baris 2: $N$ bilangan terurut.

## Format Keluaran

Cetak `YA` jika ada, atau `TIDAK` jika tidak ada.
MD,
                'cases' => [
                    ['in' => "5 9\n1 2 4 7 11", 'out' => 'YA', 'sample' => true],
                    ['in' => "4 10\n1 2 3 4", 'out' => 'TIDAK', 'sample' => false],
                ],
            ],
        ];

        $map = [];
        foreach ($defs as $def) {
            $problem = Problem::updateOrCreate(
                ['slug' => $def['slug']],
                [
                    'title' => $def['title'], 'statement_md' => $def['statement_md'],
                    'time_limit_ms' => 1000, 'memory_limit_kb' => 262144,
                    'scoring_type' => ScoringType::Icpc, 'difficulty' => $def['difficulty'],
                    'tags' => $def['tags'], 'is_public' => true, 'author_id' => $author->id,
                ],
            );
            if ($problem->testCases()->count() === 0) {
                $this->seedCases($problem, $def['cases']);
            }
            $map[$def['slug']] = $problem;
        }

        return $map;
    }

    /**
     * @param  array<int, array{in: string, out: string, sample: bool}>  $cases
     */
    private function seedCases(Problem $problem, array $cases): void
    {
        foreach ($cases as $idx => $c) {
            $order = $idx + 1;
            $in = "test-cases/{$problem->id}/{$order}.in";
            $out = "test-cases/{$problem->id}/{$order}.out";
            Storage::disk('local')->put($in, $c['in']."\n");
            Storage::disk('local')->put($out, $c['out']."\n");
            $problem->testCases()->create(['input_path' => $in, 'output_path' => $out, 'is_sample' => $c['sample'], 'order' => $order]);
        }
    }

    /**
     * @param  array<string, mixed>  $def
     */
    private function upsertChapter(Course $course, array $def, int $order): void
    {
        $chapter = CourseChapter::updateOrCreate(
            ['course_id' => $course->id, 'slug' => $def['slug']],
            ['title' => $def['title'], 'order' => $order, 'require_previous_chapter' => $order > 1],
        );

        foreach ($def['items'] as $idx => $item) {
            $saved = $chapter->items()->updateOrCreate(
                ['order' => $idx + 1],
                [
                    'title' => $item['title'], 'type' => $item['type'],
                    'content_md' => $item['content_md'] ?? null, 'problem_id' => $item['problem_id'] ?? null,
                    'passing_score' => $item['passing_score'] ?? null, 'min_correct' => $item['min_correct'] ?? null,
                    'allow_retake' => $item['allow_retake'] ?? true, 'max_attempts' => $item['max_attempts'] ?? null,
                    'time_limit_minutes' => $item['time_limit_minutes'] ?? null,
                ],
            );
            if (! empty($item['questions']) && $saved->questions()->count() === 0) {
                $this->seedQuestions($saved, $item['questions']);
            }
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $questions
     */
    private function seedQuestions(ChapterItem $item, array $questions): void
    {
        foreach ($questions as $qIdx => $qDef) {
            $q = AssessmentQuestion::create([
                'chapter_item_id' => $item->id, 'question_md' => $qDef['question_md'],
                'explanation_md' => $qDef['explanation_md'] ?? null, 'points' => 1, 'order' => $qIdx + 1,
            ]);
            foreach ($qDef['options'] as $oIdx => $opt) {
                $q->options()->create(['label' => $opt['label'], 'is_correct' => $opt['is_correct'], 'order' => $oIdx + 1]);
            }
        }
    }

    /**
     * @param  array<string, Problem>  $problems
     * @return array<int, array<string, mixed>>
     */
    private function chapters(array $problems): array
    {
        return [
            [
                'slug' => 'kompleksitas-prefix-sum',
                'title' => 'Kompleksitas Big-O & Prefix Sum',
                'items' => [
                    [
                        'type' => 'reading',
                        'title' => 'Analisis Kompleksitas Waktu (Big-O)',
                        'content_md' => <<<'MD'
## Mengukur Efisiensi Algoritma

Di C++, mesin grader mampu menjalankan sekitar $10^8$ operasi sederhana per detik. Jika $N = 10^5$, algoritma $O(N^2)$ butuh $10^{10}$ operasi (TLE), sedangkan $O(N \log N)$ atau $O(N)$ selesai dalam milidetik.

```cpp
#include <iostream>
using namespace std;

int main() {
    long long n = 100000;
    cout << n * (n + 1) / 2 << "\n";
    return 0;
}
```
MD,
                    ],
                    [
                        'type' => 'reading',
                        'title' => 'Prefix Sum 1D untuk Query Rentang O(1)',
                        'content_md' => <<<'MD'
## Teknik Prekomputasi Prefix Sum

Dengan menyimpan `pref[i] = pref[i - 1] + a[i]`, jumlah rentang $[L, R]$ dihitung dalam $O(1)$ lewat `pref[R] - pref[L - 1]`.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<long long> a = {0, 2, 4, 1, 3, 5};
    vector<long long> pref(6, 0);
    for (int i = 1; i <= 5; i++) pref[i] = pref[i - 1] + a[i];
    cout << pref[5] - pref[1] << "\n";
    return 0;
}
```
MD,
                    ],
                    ['type' => 'practice_lab', 'title' => 'Latihan: Jumlah Rentang (Prefix Sum)', 'problem_id' => $problems['jumlah-rentang-prefix-sum']->id],
                    [
                        'type' => 'quiz',
                        'title' => 'Kuis Bab 1: Kompleksitas & Prefix Sum',
                        'passing_score' => 50,
                        'min_correct' => 1,
                        'questions' => [
                            [
                                'question_md' => 'Berapa kompleksitas waktu menjawab 1 query rentang $[L, R]$ menggunakan Prefix Sum?',
                                'explanation_md' => 'Setelah prekomputasi $O(N)$, setiap query cukup menghitung `pref[R] - pref[L - 1]` dalam $O(1)$.',
                                'options' => [['label' => 'O(1)', 'is_correct' => true], ['label' => 'O(N)', 'is_correct' => false]],
                            ],
                        ],
                    ],
                ],
            ],
            [
                'slug' => 'binary-search',
                'title' => 'Binary Search',
                'items' => [
                    [
                        'type' => 'reading',
                        'title' => 'Pencarian Biner & lower_bound',
                        'content_md' => <<<'MD'
## Memangkas Ruang Pencarian Setengahnya ($O(\log N)$)

Pada array terurut, `lower_bound(v.begin(), v.end(), x)` mencari elemen pertama $\ge x$.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {1, 3, 3, 7, 9};
    auto it = lower_bound(v.begin(), v.end(), 3);
    cout << (it - v.begin()) << "\n";
    return 0;
}
```
MD,
                    ],
                    ['type' => 'practice_lab', 'title' => 'Latihan: Cari Posisi Bilangan', 'problem_id' => $problems['cari-posisi-bilangan']->id],
                ],
            ],
            [
                'slug' => 'greedy-two-pointers',
                'title' => 'Greedy & Two Pointers',
                'items' => [
                    [
                        'type' => 'reading',
                        'title' => 'Teknik Two Pointers pada Array Terurut',
                        'content_md' => <<<'MD'
## Dua Pointer dari Ujung Kiri dan Kanan

Untuk mencari dua bilangan berjumlah $K$ pada array terurut, gerakkan pointer kiri `l` maju jika jumlah $< K$, dan pointer kanan `r` mundur jika jumlah $> K$ dalam $O(N)$.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {1, 2, 4, 7, 11};
    int l = 0, r = 4, k = 9;
    while (l < r) {
        int sum = a[l] + a[r];
        if (sum == k) { cout << "YA\n"; return 0; }
        if (sum < k) l++; else r--;
    }
    cout << "TIDAK\n";
    return 0;
}
```
MD,
                    ],
                    ['type' => 'practice_lab', 'title' => 'Latihan: Pasangan Jumlah Target', 'problem_id' => $problems['pasangan-jumlah-target']->id],
                ],
            ],
            [
                'slug' => 'graf-dp-dasar',
                'title' => 'Pengenalan Graf & Dynamic Programming',
                'items' => [
                    [
                        'type' => 'reading',
                        'title' => 'Representasi Graf & Breadth-First Search (BFS)',
                        'content_md' => <<<'MD'
## Menjelajah Graf Secara Berlapis

Graf umumnya disimpan sebagai *Adjacency List* `vector<vector<int>> adj(n + 1)` dan ditelusuri jarak terpendeknya dengan `queue` (BFS) dalam $O(V + E)$.

```cpp
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    vector<vector<int>> adj = {{}, {2, 3}, {1}, {1}};
    queue<int> q;
    q.push(1);
    cout << "Mulai BFS dari simpul " << q.front() << "\n";
    return 0;
}
```
MD,
                    ],
                    [
                        'type' => 'examination',
                        'title' => 'Ujian Akhir: Pemrograman Kompetitif Dasar',
                        'passing_score' => 70,
                        'min_correct' => 2,
                        'max_attempts' => 3,
                        'time_limit_minutes' => 15,
                        'questions' => [
                            [
                                'question_md' => 'Algoritma apa yang paling tepat untuk mencari jarak terpendek pada graf tanpa bobot?',
                                'explanation_md' => 'BFS menjamin jarak terpendek dalam jumlah sisi pada graf tak berbobot.',
                                'options' => [['label' => 'Breadth-First Search (BFS)', 'is_correct' => true], ['label' => 'Bubble Sort', 'is_correct' => false]],
                            ],
                            [
                                'question_md' => 'Kompleksitas waktu algoritma Two Pointers pada array terurut berukuran $N$ adalah...',
                                'explanation_md' => 'Masing-masing pointer bergerak maksimal $N$ langkah sehingga totalnya $O(N)$.',
                                'options' => [['label' => 'O(N)', 'is_correct' => true], ['label' => 'O(N^2)', 'is_correct' => false]],
                            ],
                        ],
                    ],
                ],
            ],
        ];
    }
}
