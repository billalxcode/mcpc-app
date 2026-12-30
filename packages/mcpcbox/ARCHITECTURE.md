# mcpcbox — Hardened Multi-Language Grader & Sandbox Architecture

`mcpcbox` adalah layanan *sandbox grader* mandiri berbasis Rust (`axum` + `tokio` + OS-level `rlimit`/`wait4`) untuk platform **MCPC**.

---

## 1. Prinsip Desain & SOLID

- **Single Responsibility (SRP):** Setiap modul dan fungsi hanya memiliki satu tanggung jawab kecil (<= 10 baris per fungsi dengan *guard clause* di awal untuk mengeliminasi input/kondisi tidak valid lebih dini).
- **Open/Closed (OCP):** Penambahan bahasa baru cukup dengan mengimplementasikan trait `LanguageDriver` dan mendaftarkannya di `LanguageRegistry` tanpa mengubah logika sandbox maupun handler HTTP.
- **Dependency Inversion (DIP):** Handler evaluasi bergantung pada abstraksi `LanguageDriver` dan `SandboxLimits`, bukan implementasi spesifik satu bahasa.

### Struktur Modul (`src/`)
- `domain/` — DTO request/response, enum `Verdict`, `LanguageSpec`, dan `ApiError`.
- `languages/` — Trait `LanguageDriver`, `LanguageRegistry`, serta driver `cpp17`, `cpp20`, `c11`, dan `python3`.
- `security/` — Verifikasi HMAC-SHA256 + anti-replay timestamp, validasi batas payload (*guard clauses*), serta `rlimit` & `PR_SET_NO_NEW_PRIVS`.
- `sandbox/` — Kompilasi berbatas waktu (`killpg`), eksekusi terisolasi dengan `wait4`/`rusage`, dan komparasi output.
- `http/` — Router `axum` (`/v1/health`, `/v1/evaluate`), pembatas ukuran body (2 MB), concurrency `Semaphore`, dan middleware `X-Request-Id`.

---

## 2. Protokol Komunikasi (Laravel <-> mcpcbox)

- **Endpoint:**
  - `GET /v1/health` — status layanan, daftar bahasa aktif, dan kapasitas concurrency.
  - `POST /v1/evaluate` — kompilasi (jika bahasa terkompilasi) lalu eksekusi terhadap seluruh *test case*.
- **Header Keamanan (jika `MCPCBOX_SECRET` diset):**
  - `X-Request-Id`: UUID pelacakan request dari Laravel ke log `mcpcbox`.
  - `X-Mcpcbox-Timestamp`: Unix timestamp (detik). Ditolak jika selisih > 60 detik (anti-*replay attack*).
  - `X-Mcpcbox-Signature`: `HMAC-SHA256(secret, "{timestamp}.{raw_body}")` dalam format hex lowercase, diverifikasi secara *constant-time*.

---

## 3. Mitigasi Serangan (Threat Model)

| Ancaman | Mitigasi di `mcpcbox` |
|---|---|
| **Fork Bomb** | `RLIMIT_NPROC` (Linux) + isolasi process group (`setpgid(0, 0)`) + `killpg(..., SIGKILL)` saat selesai/timeout. |
| **Infinite Loop / CPU Hang** | `RLIMIT_CPU` + *wall-clock watchdog* (`time_limit_ms + 500ms`) + timeout kompilasi 15 detik. |
| **Memory Bomb / OOM** | `RLIMIT_AS` (Linux) + pengecekan `ru_maxrss` via `wait4` terhadap `memory_limit_kb`. |
| **Output / Disk Flood** | `RLIMIT_FSIZE = 16 MB`, `stderr` dibuang saat runtime, pembacaan `stdout` dibatasi `16 MB`. |
| **Privilege Escalation** | User non-root `mcpcbox`, `env_clear()`, dan `PR_SET_NO_NEW_PRIVS` di Linux. |
| **Request Flood / Payload Besar** | `DefaultBodyLimit::max(2 MB)`, batas `test_cases <= 100`, `source_code <= 256 KB`, dan `tokio::sync::Semaphore` untuk membatasi eksekusi paralel. |
| **Replay / Spoofed Request** | Wajib tanda tangan HMAC-SHA256 dengan jendela waktu 60 detik. |

---

## 4. Isolasi Docker & Jaringan (`docker-compose.yml` & `Dockerfile`)

- **User Non-Root Terisolasi:** Container berjalan sebagai UID/GID `10001` (`--no-create-home`, shell `/usr/sbin/nologin`). Direktori `/root` dan `/home` dikunci (`0700`).
- **Root Filesystem Read-Only:** `read_only: true` mencegah perubahan pada seluruh sistem file (`/etc`, `/usr`, `/bin`, dll.).
- **Folder Kerja Khusus (`tmpfs`):** Satu-satunya folder yang bisa ditulisi adalah `/var/lib/mcpcbox/runs` (`tmpfs`, ukuran maksimal `256 MB`, `nosuid`, `nodev`, `mode=0700`, `uid=10001`). Setiap eksekusi dibuatkan sub-folder sementara tersendiri yang otomatis terhapus setelah selesai.
- **Tanpa Volume Aplikasi:** `mcpcbox` tidak me-mount folder Laravel/database/test case sehingga kode peserta tidak pernah bisa membaca `.env` maupun *test case* soal.
- **Isolasi Jaringan (`mcpcbox_net`):** Menggunakan Docker network `internal: true` yang hanya terhubung ke `laravel.test` — container `mcpcbox` tidak memiliki akses internet maupun akses ke PostgreSQL/Redis.
- **Drop Capabilities & Resource Cap:** `cap_drop: [ALL]`, `security_opt: [no-new-privileges:true]`, `pids_limit: 64`, `mem_limit: 1g`, `cpus: 2.0`.
