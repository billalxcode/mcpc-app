# MCPC (Majalengka Competitive Programming Contests) — Blueprint Bisnis & Teknis

## 1. Konsep Bisnis & Produk

- **Positioning:** Platform *Competitive Programming* komunitas berbasis daerah (Majalengka & sekitarnya) ala **TLX TOKI**, dengan model **non-profit / gratis** yang terbuka untuk umum.
- **Target Audiens:** Mahasiswa dan umum di Majalengka & sekitarnya, serta peserta umum dari luar daerah.
- **Akses & Verifikasi Wilayah:** Akun terbuka untuk umum, dilengkapi verifikasi asal/institusi untuk kategori peserta **Majalengka Regional** (agar *scoreboard* dan *leaderboard* dapat difilter antara `All Participants` vs `Majalengka Regional`).
- **Format Kompetisi (Hybrid):**
  - **IOI / OSN Mode:** Penilaian berbasis *subtask* dan *partial score*.
  - **ICPC Mode:** Penilaian `Accepted` / `Wrong Answer` + penalti waktu.
- **Fokus Peluncuran Awal (Seimbang ala TLX):**
  - Kontes berkala + *live scoreboard*.
  - Arsip soal (*Problem Archive*) + kurikulum belajar berjenjang (*Courses*).
- **Pengelolaan Konten:** Dikelola oleh **tim inti / problem setter internal MCPC**.
- **Keberlanjutan:** Didukung oleh sponsor atau instansi daerah (tersedia slot/halaman *Sponsor Showcase*).

---

## 2. Arsitektur & Stack Teknis

- **Backend:** Laravel 13 (PHP 8.3+)
- **Frontend:** Inertia.js + React + TypeScript + Tailwind CSS v4
- **Code Editor & Math:** Monaco Editor (atau CodeMirror) untuk kode, serta Markdown + KaTeX untuk *problem statement*
- **Database & Queue/Cache:** PostgreSQL + Redis (antrean *judging*, cache *scoreboard*, dan *broadcast* driver)
- **Real-time:** Laravel Reverb (WebSocket) untuk status *submission* dan *live scoreboard*
- **Grader / Sandbox Engine:** Judge0 (self-hosted via Docker, berbasis `isolate` sandbox)
- **Bahasa Pemrograman Awal:** C++ (GCC / G++ 17 & 20)
- **Target Deployment:** VPS Linux mandiri dengan Docker / Docker Compose (App, Queue Worker, Reverb, PostgreSQL, Redis, Judge0 dalam satu ekosistem)

---

## 3. Alur Judging (Hybrid ICPC + IOI Subtask)

1. Peserta mengirimkan kode C++ (via Monaco Editor atau upload file `.cpp`).
2. Laravel menyimpan `Submission` (`verdict: Pending`) dan mengirim `JudgeSubmissionJob` ke Redis Queue.
3. Queue Worker mengambil *test case* soal, lalu mengirimkannya ke Judge0 API (batch submission) sesuai `time_limit_ms` dan `memory_limit_kb`.
4. Laravel mengevaluasi hasil per *test case*:
   - **Mode ICPC:** `Accepted` jika semua *test case* lulus; skor `100` atau `0`; menghitung *time penalty* kontes.
   - **Mode IOI:** *Test case* dikelompokkan dalam `problem_subtasks` dengan bobot poin masing-masing. Poin subtask diberikan penuh jika seluruh *test case* di subtask tersebut `AC`.
5. Hasil akhir disimpan ke PostgreSQL, lalu **Laravel Reverb** mem-broadcast pembaruan ke browser peserta dan *scoreboard* kontes secara *real-time*.

---

## 4. Rancangan Skema Database Inti

- **Pengguna & Wilayah:**
  - `users`: `name`, `username`, `email`, `role` (`admin` | `setter` | `participant`), `institution`, `city`, `is_majalengka_verified`
- **Soal & Test Case:**
  - `problems`: `slug`, `title`, `statement_md`, `time_limit_ms`, `memory_limit_kb`, `scoring_type` (`icpc` | `ioi`), `is_public`, `author_id`
  - `problem_subtasks`: `problem_id`, `name`, `points`, `order`
  - `problem_test_cases`: `problem_id`, `subtask_id`, `input_path`, `output_path`, `is_sample`, `order`
- **Submission:**
  - `submissions`: `user_id`, `problem_id`, `contest_id` (nullable), `language_code`, `source_code`, `verdict`, `score`, `max_time_ms`, `max_memory_kb`
  - `submission_results`: `submission_id`, `test_case_id`, `verdict`, `time_ms`, `memory_kb`
- **Kontes:**
  - `contests`: `slug`, `title`, `description_md`, `type` (`icpc` | `ioi`), `start_at`, `end_at`, `freeze_at`, `is_public`
  - `contest_problems`: `contest_id`, `problem_id`, `label` (`A`, `B`, `C`, ...), `order`
  - `contest_participants`: `contest_id`, `user_id`, `registered_at`
  - `contest_clarifications`: `contest_id`, `problem_id` (nullable), `user_id`, `question`, `answer`, `is_public`
- **Kurikulum & Sponsor:**
  - `courses` -> `course_chapters` -> `chapter_items` (materi Markdown atau referensi `problem_id`)
  - `sponsors`: `name`, `logo_path`, `website_url`, `tier`, `is_active`

---

## 5. Roadmap Implementasi

1. **Fase 1 — Fondasi & Environment:** Setup `docker-compose.yml` (PostgreSQL, Redis, Judge0), install Inertia.js + React + TypeScript + Laravel Reverb.
2. **Fase 2 — Database & Auth:** Migrasi tabel inti, sistem role (`admin`/`setter`/`participant`), dan profil + verifikasi peserta Majalengka.
3. **Fase 3 — Problem Bank & Grader Engine:** CRUD Soal + Subtask + Upload Test Case, `Judge0Client`, `JudgeSubmissionJob`, dan *broadcast* Reverb.
4. **Fase 4 — Halaman Soal & Editor:** Daftar soal, tampilan soal (Markdown + KaTeX), Monaco Editor C++, dan daftar *submission* live.
5. **Fase 5 — Contest Engine & Live Scoreboard:** Registrasi kontes, timer, klarifikasi, dan *scoreboard* ICPC/IOI dengan filter `All` vs `Majalengka Regional`.
6. **Fase 6 — Courses & Sponsor Showcase:** Modul kurikulum terstruktur dan halaman/slot sponsor.


---

## 6. Catatan Pengembangan Lanjutan: Custom C++ Grader Worker

Untuk menggantikan ketergantungan pada image `judge0/judge0` yang berukuran multi-GB dan hanya tersedia di `linux/amd64`, rencanakan pembuatan **Custom C++ Grader Worker** ringan (~150–250 MB, mendukung `arm64` & `amd64` native):

- **Struktur Layanan:** 1 container Docker khusus di folder `grader/` (berisi `g++`, `isolate`/resource limiter, dan HTTP runner ringan di Go atau Python).
- **Keunggulan Teknis:**
  - Compile `g++ -std=c++17 / c++20 -O2` **1 kali per submission** (bukan per test case), lalu eksekusi binary terhadap semua test case.
  - Tidak membutuhkan `judge0-db` maupun `judge0-redis` terpisah.
  - Siap dikembangkan untuk *custom checker* (special judge) dan *interactive problem* ala TLX/OSN.
- **Integrasi Laravel:**
  - Buat `GraderClientInterface` di `app/Services/Grader/` beserta `CustomGraderClient` agar bisa dipilih lewat `.env` (`GRADER_DRIVER=custom` vs `judge0`) tanpa mengubah alur `JudgeSubmissionJob`.
