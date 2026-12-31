<?php

namespace Database\Seeders;

use App\Models\AssessmentQuestion;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Models\Problem;
use Illuminate\Database\Seeder;

class CppBasicCourseSeeder extends Seeder
{
    /**
     * @param  array<string, Problem>  $problems
     */
    public function seed(array $problems): void
    {
        $course = Course::updateOrCreate(
            ['slug' => 'pemrograman-dasar'],
            [
                'title' => 'Pemrograman Dasar C++',
                'description_md' => 'Kurikulum lengkap C++ modern dalam bahasa Indonesia: dari struktur program, tipe data, percabangan, perulangan, array & vector, string, fungsi & rekursi, hingga STL sorting.',
                'order' => 1,
                'is_published' => true,
            ],
        );

        foreach ($this->chapters($problems) as $order => $chapterDef) {
            $this->upsertChapter($course, $chapterDef, $order + 1);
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
            $savedItem = $chapter->items()->updateOrCreate(
                ['order' => $idx + 1],
                [
                    'title' => $item['title'],
                    'type' => $item['type'],
                    'content_md' => $item['content_md'] ?? null,
                    'problem_id' => $item['problem_id'] ?? null,
                    'passing_score' => $item['passing_score'] ?? null,
                    'min_correct' => $item['min_correct'] ?? null,
                    'allow_retake' => $item['allow_retake'] ?? true,
                    'max_attempts' => $item['max_attempts'] ?? null,
                ],
            );
            if (! empty($item['questions'])) {
                $this->syncQuestions($savedItem, $item['questions']);
            }
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $questions
     */
    private function syncQuestions(ChapterItem $item, array $questions): void
    {
        if ($item->questions()->count() > 0) {
            return;
        }
        foreach ($questions as $qIdx => $qDef) {
            $q = AssessmentQuestion::create([
                'chapter_item_id' => $item->id, 'question_md' => $qDef['question_md'],
                'explanation_md' => $qDef['explanation_md'] ?? null,
                'points' => $qDef['points'] ?? 1, 'order' => $qIdx + 1,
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
            $this->chapterIntro($problems['a-plus-b']),
            $this->chapterVariables($problems['luas-keliling-persegi-panjang']),
            $this->chapterBranching($problems['ganjil-genap-nol']),
            $this->chapterLoops($problems['jumlah-deret']),
            $this->chapterArrays($problems['jumlah-subtask'], $problems['maksimum-minimum']),
            $this->chapterStrings($problems['cek-palindrom']),
            $this->chapterFunctions($problems['faktorial-modulo']),
            $this->chapterStl($problems['urutkan-bilangan']),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function chapterIntro(Problem $problem): array
    {
        return [
            'slug' => 'pendahuluan',
            'title' => 'Pengenalan C++ & Input/Output',
            'items' => [
                [
                    'type' => 'lesson',
                    'title' => 'Struktur Program C++',
                    'content_md' => <<<'MD'
## Struktur Program C++

Setiap program C++ dieksekusi mulai dari fungsi `main()`. Komponen utamanya meliputi:
1. **Header (`#include <iostream>`)** untuk membaca masukan (`cin`) dan mencetak keluaran (`cout`).
2. **Namespace (`using namespace std;`)** agar kita tidak perlu menulis `std::` berulang kali.
3. **Nilai kembalian (`return 0;`)** yang menandakan program selesai tanpa galat.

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
                ],
                [
                    'type' => 'lesson',
                    'title' => 'Fast I/O dan Format Keluaran',
                    'content_md' => <<<'MD'
## Mempercepat `cin` dan `cout`

Pada soal pemrograman kompetitif dengan $10^5$ baris masukan atau lebih, tambahkan dua baris berikut di awal `main()`:

```cpp
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int x;
    cin >> x;
    cout << "Nilai x = " << x << "\n";
    return 0;
}
```

Gunakan `"\n"` alih-alih `endl`, karena `endl` memaksa buffer dicetak (*flush*) setiap baris dan jauh lebih lambat.
MD,
                ],
                ['type' => 'problem', 'title' => 'Latihan: A + B Problem', 'problem_id' => $problem->id],
                [
                    'type' => 'quiz',
                    'title' => 'Kuis Bab 1: Dasar C++ & I/O',
                    'content_md' => 'Jawab pertanyaan berikut untuk menguji pemahaman struktur dasar program C++ dan Fast I/O.',
                    'passing_score' => 50,
                    'min_correct' => 1,
                    'allow_retake' => true,
                    'questions' => [
                        [
                            'question_md' => 'Header standar apa yang digunakan untuk `cin` dan `cout` di C++?',
                            'explanation_md' => '`#include <iostream>` menyediakan objek input/output standar `cin` dan `cout`.',
                            'options' => [
                                ['label' => '<iostream>', 'is_correct' => true],
                                ['label' => '<vector>', 'is_correct' => false],
                                ['label' => '<algorithm>', 'is_correct' => false],
                            ],
                        ],
                        [
                            'question_md' => 'Mengapa `"\n"` lebih disarankan daripada `endl` pada pemrograman kompetitif?',
                            'explanation_md' => '`endl` melakukan flush buffer berulang kali sehingga jauh lebih lambat dibanding `"\n"`.',
                            'options' => [
                                ['label' => 'Karena `endl` memaksa flush buffer setiap baris', 'is_correct' => true],
                                ['label' => 'Karena `"\n"` otomatis mengurutkan output', 'is_correct' => false],
                            ],
                        ],
                    ],
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function chapterVariables(Problem $problem): array
    {
        return [
            'slug' => 'variabel-operator',
            'title' => 'Variabel, Tipe Data & Operator',
            'items' => [
                [
                    'type' => 'lesson',
                    'title' => 'Tipe Data Primitif dan Batas Nilai',
                    'content_md' => <<<'MD'
## Mengenal Tipe Data di C++

Memilih tipe data yang tepat mencegah kesalahan *integer overflow*:
- `int` (32-bit): rentang sekitar $-2 \times 10^9$ hingga $2 \times 10^9$.
- `long long` (64-bit): rentang hingga $\pm 9 \times 10^{18}$. Gunakan ini saat mengalikan dua bilangan $\le 10^9$.
- `double`: bilangan desimal presisi ganda (sekitar 15 digit signifikan).
- `char`: satu karakter ASCII seperti `'A'` atau `'7'`.
- `bool`: nilai kebenaran `true` atau `false`.

```cpp
#include <iostream>
using namespace std;

int main() {
    long long p = 1000000000LL;
    long long l = 1000000000LL;
    cout << p * l << "\n";
    return 0;
}
```
MD,
                ],
                [
                    'type' => 'lesson',
                    'title' => 'Operator Aritmetika, Modulo & Casting',
                    'content_md' => <<<'MD'
## Operator Penting

- `+`, `-`, `*`, `/` melakukan operasi dasar. Pembagian dua `int` membuang sisa desimal (`7 / 2 == 3`).
- `%` (**modulo**) menghasilkan sisa pembagian (`7 % 2 == 1`).
- Untuk pembagian desimal dari bilangan bulat, lakukan *type casting*: `(double) a / b`.

```cpp
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int a = 7, b = 2;
    cout << a / b << " sisa " << a % b << "\n";
    cout << fixed << setprecision(2) << (double) a / b << "\n";
    return 0;
}
```
MD,
                ],
                ['type' => 'problem', 'title' => 'Latihan: Luas & Keliling Persegi Panjang', 'problem_id' => $problem->id],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function chapterBranching(Problem $problem): array
    {
        return [
            'slug' => 'percabangan',
            'title' => 'Percabangan Logika',
            'items' => [
                [
                    'type' => 'lesson',
                    'title' => 'Pernyataan if, else if, dan else',
                    'content_md' => <<<'MD'
## Mengambil Keputusan dengan `if`

Operator perbandingan di C++ meliputi `==`, `!=`, `<`, `<=`, `>`, `>=`, serta operator logika `&&` (DAN), `||` (ATAU), dan `!` (TIDAK).

```cpp
#include <iostream>
using namespace std;

int main() {
    int nilai;
    cin >> nilai;

    if (nilai >= 85) {
        cout << "A\n";
    } else if (nilai >= 70) {
        cout << "B\n";
    } else {
        cout << "C\n";
    }
    return 0;
}
```
MD,
                ],
                [
                    'type' => 'lesson',
                    'title' => 'Switch-Case dan Operator Ternary',
                    'content_md' => <<<'MD'
## `switch-case` dan Ternary `?:`

Gunakan `switch` ketika memeriksa satu variabel diskret (`int` atau `char`), dan operator ternary untuk kondisi ringkas satu baris.

```cpp
#include <iostream>
using namespace std;

int main() {
    int hari;
    cin >> hari;

    switch (hari) {
        case 1: cout << "Senin\n"; break;
        case 2: cout << "Selasa\n"; break;
        default: cout << "Hari lainnya\n";
    }

    string status = (hari <= 5) ? "Kerja" : "Libur";
    cout << status << "\n";
    return 0;
}
```
MD,
                ],
                ['type' => 'problem', 'title' => 'Latihan: Ganjil, Genap, atau Nol', 'problem_id' => $problem->id],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function chapterLoops(Problem $problem): array
    {
        return [
            'slug' => 'perulangan',
            'title' => 'Perulangan (Loop)',
            'items' => [
                [
                    'type' => 'lesson',
                    'title' => 'Perulangan for, while, dan do-while',
                    'content_md' => <<<'MD'
## Mengulang Perintah Secara Terstruktur

Gunakan `for` saat jumlah iterasi sudah diketahui, dan `while` saat iterasi bergantung pada kondisi dinamis.

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    long long total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    cout << total << "\n";
    return 0;
}
```
MD,
                ],
                [
                    'type' => 'lesson',
                    'title' => 'Nested Loop, break, dan continue',
                    'content_md' => <<<'MD'
## Mengontrol Alur Perulangan

- `continue` melompati sisa kode pada iterasi saat ini dan lanjut ke iterasi berikutnya.
- `break` menghentikan perulangan terdalam secara langsung.

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 5; i++) {
        if (i == 3) continue;
        if (i == 5) break;
        cout << i << " ";
    }
    cout << "\n";
    return 0;
}
```
MD,
                ],
                ['type' => 'problem', 'title' => 'Latihan: Jumlah Deret 1 sampai N', 'problem_id' => $problem->id],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function chapterArrays(Problem $sumProblem, Problem $minMaxProblem): array
    {
        return [
            'slug' => 'perulangan-array',
            'title' => 'Array & std::vector',
            'items' => [
                [
                    'type' => 'lesson',
                    'title' => 'Array Statis dan Menghindari Overflow',
                    'content_md' => <<<'MD'
## Menyimpan Banyak Data Sekaligus

Array menyimpan kumpulan elemen bertipe sama secara berurutan di memori dengan indeks mulai dari `0`.
Jika $N \le 10^5$ dan setiap elemen $A_i \le 10^9$, total penjumlahan mencapai $10^{14}$, sehingga variabel akumulator harus bertipe `long long`.

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        total += x;
    }
    cout << total << "\n";
    return 0;
}
```
MD,
                ],
                [
                    'type' => 'lesson',
                    'title' => 'Mengenal std::vector Modern',
                    'content_md' => <<<'MD'
## `std::vector`: Array Dinamis di C++

`vector<T>` dapat menyesuaikan ukuran secara dinamis dan aman saat dilewatkan ke fungsi.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }
    for (int x : a) {
        cout << x << " ";
    }
    cout << "\n";
    return 0;
}
```
MD,
                ],
                ['type' => 'problem', 'title' => 'Latihan: Penjumlahan Array (Subtask)', 'problem_id' => $sumProblem->id],
                ['type' => 'problem', 'title' => 'Latihan: Nilai Maksimum & Minimum', 'problem_id' => $minMaxProblem->id],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function chapterStrings(Problem $problem): array
    {
        return [
            'slug' => 'string-karakter',
            'title' => 'String & Manipulasi Teks',
            'items' => [
                [
                    'type' => 'lesson',
                    'title' => 'Menggunakan std::string dan getline',
                    'content_md' => <<<'MD'
## Bekerja dengan Teks Menggunakan `std::string`

`cin >> s` membaca satu kata (berhenti di spasi), sedangkan `getline(cin, s)` membaca satu baris penuh.
Panjang string diperoleh melalui `s.size()`, dan karakter ke-$i$ diakses lewat `s[i]`.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;
    cout << "Panjang: " << s.size() << "\n";
    cout << "Huruf pertama: " << s[0] << "\n";
    return 0;
}
```
MD,
                ],
                [
                    'type' => 'lesson',
                    'title' => 'Operasi Karakter dan Substring',
                    'content_md' => <<<'MD'
## Library `<cctype>` dan `substr()`

Fungsi di `<cctype>` seperti `tolower(c)`, `toupper(c)`, dan `isdigit(c)` memudahkan pengecekan karakter, sedangkan `s.substr(pos, len)` mengambil potongan string.

```cpp
#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string s = "Majalengka";
    cout << s.substr(0, 4) << "\n";
    cout << (char) tolower(s[0]) << "\n";
    return 0;
}
```
MD,
                ],
                ['type' => 'problem', 'title' => 'Latihan: Cek Palindrom', 'problem_id' => $problem->id],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function chapterFunctions(Problem $problem): array
    {
        return [
            'slug' => 'fungsi-rekursi',
            'title' => 'Fungsi & Rekursi',
            'items' => [
                [
                    'type' => 'lesson',
                    'title' => 'Fungsi: Pass by Value vs Pass by Reference',
                    'content_md' => <<<'MD'
## Memecah Kode dengan Fungsi

- **Pass by value (`int x`)**: fungsi menerima salinan nilai, perubahan tidak memengaruhi variabel asli.
- **Pass by reference (`vector<int>& v`)**: fungsi mengakses data asli secara langsung tanpa menyalin memori besar.

```cpp
#include <iostream>
using namespace std;

void tukar(int& a, int& b) {
    int tmp = a;
    a = b;
    b = tmp;
}

int main() {
    int x = 3, y = 9;
    tukar(x, y);
    cout << x << " " << y << "\n";
    return 0;
}
```
MD,
                ],
                [
                    'type' => 'lesson',
                    'title' => 'Konsep Rekursi dan Base Case',
                    'content_md' => <<<'MD'
## Fungsi yang Memanggil Dirinya Sendiri

Setiap fungsi rekursif wajib memiliki **base case** (kondisi berhenti) agar tidak terjadi *stack overflow*.

```cpp
#include <iostream>
using namespace std;

long long faktorial(int n) {
    if (n <= 1) return 1;
    return n * faktorial(n - 1);
}

int main() {
    cout << faktorial(5) << "\n";
    return 0;
}
```
MD,
                ],
                ['type' => 'problem', 'title' => 'Latihan: Faktorial Modulo', 'problem_id' => $problem->id],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function chapterStl(Problem $problem): array
    {
        return [
            'slug' => 'stl-sorting',
            'title' => 'Pengenalan STL & Sorting',
            'items' => [
                [
                    'type' => 'lesson',
                    'title' => 'std::sort dan std::pair',
                    'content_md' => <<<'MD'
## Mengurutkan Data dengan `std::sort`

`sort(a.begin(), a.end())` berjalan dalam kompleksitas waktu $O(N \log N)$, sanggup mengurutkan $10^5$ elemen dalam puluhan milidetik.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {5, 1, 4, 2, 8};
    sort(v.begin(), v.end());
    for (int x : v) cout << x << " ";
    cout << "\n";
    return 0;
}
```
MD,
                ],
                [
                    'type' => 'lesson',
                    'title' => 'std::set, std::map, dan Kompleksitas Dasar',
                    'content_md' => <<<'MD'
## Struktur Data Pencarian Cepat ($O(\log N)$)

- `set<int>`: menyimpan kumpulan nilai unik secara terurut otomatis.
- `map<string, int>`: menyimpan pasangan *key-value* (misalnya menghitung frekuensi kata).

```cpp
#include <iostream>
#include <map>
#include <set>
using namespace std;

int main() {
    set<int> unik = {3, 1, 3, 2};
    map<string, int> skor;
    skor["andi"] = 100;
    cout << unik.size() << " " << skor["andi"] << "\n";
    return 0;
}
```
MD,
                ],
                ['type' => 'problem', 'title' => 'Latihan: Urutkan Bilangan', 'problem_id' => $problem->id],
                [
                    'type' => 'examination',
                    'title' => 'Ujian Akhir: Pemrograman Dasar C++',
                    'content_md' => 'Ujian evaluasi akhir seluruh materi Pemrograman Dasar C++. Minimal skor 70 dan minimal 2 jawaban benar untuk lulus.',
                    'passing_score' => 70,
                    'min_correct' => 2,
                    'allow_retake' => true,
                    'max_attempts' => 3,
                    'questions' => [
                        [
                            'question_md' => 'Tipe data apa yang aman digunakan untuk menampung hasil perkalian dua bilangan hingga $10^9$?',
                            'explanation_md' => '`long long` (64-bit) menampung hingga $\pm 9 \times 10^{18}$, sedangkan `int` akan mengalami overflow.',
                            'options' => [
                                ['label' => 'int', 'is_correct' => false],
                                ['label' => 'long long', 'is_correct' => true],
                                ['label' => 'char', 'is_correct' => false],
                            ],
                        ],
                        [
                            'question_md' => 'Berapa kompleksitas waktu `std::sort` untuk mengurutkan $N$ elemen di C++?',
                            'explanation_md' => '`std::sort` menggunakan Introsort dengan kompleksitas waktu $O(N \log N)$.',
                            'options' => [
                                ['label' => 'O(N log N)', 'is_correct' => true],
                                ['label' => 'O(N^2)', 'is_correct' => false],
                                ['label' => 'O(1)', 'is_correct' => false],
                            ],
                        ],
                        [
                            'question_md' => 'Apa fungsi `base case` pada fungsi rekursif?',
                            'explanation_md' => 'Base case menghentikan pemanggilan rekursif agar tidak terjadi stack overflow.',
                            'options' => [
                                ['label' => 'Menghapus isi vector', 'is_correct' => false],
                                ['label' => 'Menghentikan rekursi pada kondisi tertentu', 'is_correct' => true],
                            ],
                        ],
                    ],
                ],
            ],
        ];
    }
}
