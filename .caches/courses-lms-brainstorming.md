# Brainstorming: Pengembangan Fitur Courses (Full LMS & Progression Gating)

Dokumen ini mencatat hasil brainstorming untuk pengembangan fitur **Courses** menjadi sistem pembelajaran terstruktur (*Learning Management System*) lengkap dengan tipe materi beragam, pencatatan skor, evaluasi kuis & ujian, serta aturan kelulusan dan prasyarat (*prerequisite*).

---

## 1. Tipe Step dalam 1 Kursus / Bab

Setiap bab (`course_chapters`) berisi urutan step (`chapter_items`) yang terdiri dari **4 tipe**:

1. **Reading (`reading` / materi bacaan)**
   - Artikel Markdown + KaTeX + syntax highlight kode + optional *Try It Yourself* playground (`mcpcbox`).
   - Status selesai: ditandai selesai oleh user (atau otomatis saat dibaca sampai selesai).
2. **Practice Lab (`practice_lab` / latihan pemrograman)**
   - Soal pemrograman interaktif yang dinilai oleh grader `mcpcbox` (ICPC / IOI).
   - Mencatat skor (`0..100`), verdict (`AC`, `WA`, `TLE`, dll.), jumlah percobaan, serta waktu terbaik.
3. **Quiz (`quiz` / kuis pemahaman konsep)**
   - Pertanyaan pilihan ganda / isian singkat per step.
   - Menampilkan feedback **benar / salah**, pembahasan (opsional setelah selesai), **skor** (`0..100`), serta jumlah jawaban benar (`correct_count / total_questions`).
   - Dapat dikonfigurasi batas percobaan ulang (*unlimited* atau *max attempts*).
4. **Examination (`examination` / ujian akhir bab atau kursus)**
   - Evaluasi formal (dapat menggabungkan soal teori pilihan ganda dan/atau soal koding).
   - Memiliki aturan kelulusan ketat: **minimal jumlah benar** (`min_correct`) dan/atau **minimal skor** (`passing_score`), opsional **batas waktu (*timer*)**, serta kebijakan **boleh mengulang (*retake*) atau tidak** (`allow_retake`, `max_attempts`, `cooldown_minutes`).
   - Menjadi gerbang utama untuk membuka bab/modul berikutnya atau menyatakan peserta lulus kursus.

---

## 2. Sistem Progress & Pencatatan Skor

- **Progress per Step (`user_item_progress`):**
  - `status`: `locked` | `available` | `in_progress` | `completed` | `passed` | `failed`
  - `best_score`: skor terbaik yang pernah dicapai (`0..100`)
  - `last_score`: skor percobaan terakhir
  - `attempts_count`: total percobaan
  - `completed_at` / `passed_at`
- **Progress per Bab & Kursus:**
  - Persentase penyelesaian dihitung real-time berdasarkan bobot/jumlah step yang sudah `completed`/`passed`.
  - Rata-rata skor lab, kuis, dan ujian tercatat di ringkasan kursus dan profil peserta.
- **Riwayat Percobaan Quiz & Examination (`assessment_attempts` & `assessment_answers`):**
  - Mencatat setiap attempt: waktu mulai, waktu selesai, `score`, `correct_count`, `wrong_count`, `total_questions`, `is_passed`.
  - Mencatat detail jawaban user per soal (`selected_option_id` / `answer_text`, `is_correct`) agar peserta bisa meninjau soal mana yang benar dan mana yang salah.

---

## 3. Sistem Prasyarat (*Step Requirements & Module Gating*)

Setiap step maupun bab dapat memiliki aturan prasyarat sendiri:

1. **Prasyarat Antar-Step (`step_requirements`):**
   - Harus menyelesaikan/lulus step tertentu terlebih dahulu (`required_item_id`).
   - Syarat **minimal skor** pada step prasyarat (contoh: *Practice Lab Bab 1 minimal skor 80* atau *Quiz Bab 1 minimal nilai 75*).
2. **Kriteria Kelulusan Quiz & Examination:**
   - **Minimal jawaban benar** (`min_correct`, misalnya minimal 7 dari 10 soal benar) **dan/atau** **minimal skor** (`passing_score`, misalnya `>= 70`).
   - **Kebijakan Pengulangan (*Retake Policy*):**
     - `allow_retake`: `true` / `false`
     - `max_attempts`: misalnya `null` (tak terbatas), `3` (maksimal 3 kali), atau `1` (sekali saja untuk ujian final)
     - `cooldown_minutes`: jeda sebelum boleh mengulang ujian lagi (opsional)
3. **Pembukaan Modul / Bab Berikutnya (*Chapter Unlocking*):**
   - Bab $k+1$ berstatus **Terkunci (`locked`)** sampai syarat bab $k$ terpenuhi (misalnya: seluruh step wajib di Bab $k$ selesai **dan** lulus `examination` Bab $k$).
   - Begitu peserta dinyatakan **Lulus (`passed`)**, bab selanjutnya otomatis terbuka (`unlocked`) dan progress kursus bertambah.

---

## 4. Rancangan Skema Database (Draft Awal)

- `chapter_items`: tambah/perluas `type` (`reading`, `practice_lab`, `quiz`, `examination`), tambah `is_required`, `passing_score`, `min_correct`, `allow_retake`, `max_attempts`, `time_limit_minutes`.
- `chapter_item_prerequisites`: `chapter_item_id`, `required_item_id`, `min_score`.
- `chapter_prerequisites`: `chapter_id`, `required_chapter_id`, `require_exam_pass`.
- `assessment_questions`: `chapter_item_id`, `question_md`, `explanation_md`, `question_type` (`single_choice`, `multiple_choice`), `points`, `order`.
- `assessment_options`: `question_id`, `label`, `is_correct`, `order`.
- `user_item_progress`: `user_id`, `chapter_item_id`, `status`, `best_score`, `attempts_count`, `passed_at`, `completed_at`.
- `assessment_attempts`: `user_id`, `chapter_item_id`, `attempt_number`, `score`, `correct_count`, `wrong_count`, `is_passed`, `started_at`, `submitted_at`.
- `assessment_attempt_answers`: `attempt_id`, `question_id`, `selected_option_id`, `is_correct`.

---

## 5. Rancangan UI/UX Utama

- **Sidebar Kurikulum (`CourseCurriculumSidebar`):**
  - Ikon khusus per tipe step (*Reading*, *Practice Lab*, *Quiz*, *Examination*).
  - Indikator status per step: terkunci (ikon gembok + tooltip syarat belum terpenuhi), tersedia, selesai/lulus (centang hijau + skor), atau gagal (butuh mengulang).
- **Workspace Quiz & Examination:**
  - Daftar pertanyaan interaktif, indikator jumlah terjawab, timer countdown (jika ujian berbatas waktu), tombol submit konfirmasi.
  - Halaman hasil langsung menampilkan **Lulus / Belum Lulus**, skor akhir, rincian **benar & salah**, pembahasan per soal, serta tombol **Ulangi** (jika `allow_retake` aktif dan kuota attempt masih tersedia) atau **Lanjut ke Bab Berikutnya** (jika lulus).
- **Panel Admin / Setter (`Admin/Courses`):**
  - Builder step untuk mengelola Reading, menghubungkan Practice Lab, membuat bank pertanyaan Quiz/Examination, dan mengatur *requirements* (prasyarat step, minimal skor, minimal benar, serta aturan retake).

---

## 6. Poin Keputusan untuk Tahap Perencanaan Nanti

1. **Skor Quiz/Examination:** Dihitung rata-rata bobot per soal (`points`) atau persentase jumlah soal benar (`correct / total * 100`)?
2. **Saat User Gagal Ujian (`allow_retake = false` / attempt habis):** Apakah user tetap boleh melanjutkan dengan status *audit* atau benar-benar tertahan sampai di-reset oleh admin/instruktur?
3. **Sertifikat / Badge Kelulusan Kursus:** Apakah perlu diterbitkan otomatis ketika seluruh bab dan ujian akhir kursus lulus?
4. **REST API (`/api/v1/*`):** Apakah fitur LMS lengkap ini juga diekspos ke endpoint API v1?
