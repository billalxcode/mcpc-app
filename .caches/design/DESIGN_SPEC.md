# Spesifikasi Sistem Desain UI/UX — Tactile Swiss Bento (Referensi: Cognify Dashboard)

**Referensi Visual:** [reference-cognify-dashboard.jpg](./reference-cognify-dashboard.jpg) (`2000 × 1500 px`, viewport shell `1678 × 1186 px`)  
**Token CSS Siap Pakai:** [tokens.css](./tokens.css)  
**Target Implementasi:** Platform Competitive Programming **MCPC** (Inertia.js + React + TypeScript + Tailwind CSS v4)

---

## 1. Filosofi & Karakter Desain

Desain referensi ini mengusung estetika **"Tactile Swiss Bento"** — perpaduan antara ketenangan *Swiss minimalism* (kanvas abu-abu sejuk `#F4F5F7`, kartu putih murni `#FFFFFF` tanpa garis tepi keras) dengan **tiga aksen warna berenergi tinggi** (*Emerald*, *Electric Cobalt*, *Berry Magenta*) dan tekstur garis diagonal (*diagonal hatching*) sebagai pengikat visual di seluruh grafik.

Lima prinsip utama yang membuat desain ini terasa premium dan sangat rapi:

1. **Kontras Elevasi Tanpa Garis Keras (*Borderless Depth*):** Kartu-kartu tidak memakai border tebal `1px solid #E2E8F0`. Pemisahan antara kanvas `#F4F5F7` dan kartu `#FFFFFF` diciptakan lewat selisih luminance halus ditambah bayangan lembut (`shadow-card`). Satu-satunya garis pemisah tegas ada di bawah strip navigasi atas (`1px solid #E8E8E8`).
2. **Hierarki "Light Display + Bold Accent":** Judul halaman besar (`Project Management Overview`) memakai bobot ringan-sedang (`400`–`500`) sehingga tidak terlihat berat atau "berteriak", sementara fokus mata langsung ditarik ke angka KPI (`tabular-nums`) dan tombol aksi utama **Obsidian Pill** (`+ New task`).
3. **Navigasi "Detached Floating Pills":** Berbeda dengan tab bar konvensional yang menempel dalam satu container panjang, setiap item navigasi berdiri sebagai **pil terpisah** (`gap: 8px–10px`) di atas strip header putih `#FFFFFF`. Tab non-aktif berwarna `#F2F2F2`, sedangkan tab aktif membalik kontras menjadi pil grafit gelap (`#333335 → #1E1D22`).
4. **Satu Bahasa Visual Antar Grafik (*Motif Continuity*):** Pola arsiran diagonal `135deg` pada kartu bar `Task Progress` muncul kembali sebagai isi *progress bar* horizontal di kartu `Project Status`. Tiga warna utama (*Emerald*, *Cobalt*, *Magenta*) juga konsisten dipakai sebagai pengkode kategori di seluruh 6 kartu.
5. **Dual-Encoding pada Visualisasi Data:** Pada `Task Progress`, *tinggi total kartu* mengodekan jumlah item absolut (`205`, `106`, `168`), sedangkan *tinggi kotak arsiran putih di dalamnya* mengodekan persentase progres (`87%`, `36%`, `78%`) — padat informasi namun tetap bersih.

---

## 2. Sistem Warna (Color System)

Semua nilai hex di bawah disampling langsung dari gambar referensi `reference-cognify-dashboard.jpg`:

### 2.1 Kanvas, Permukaan & Tinta

| Token | Hex | Peran |
| :--- | :--- | :--- |
| `--color-surface` | `#FFFFFF` | Strip header atas & permukaan kartu Bento utama |
| `--color-canvas` | `#F4F5F7` | Latar belakang utama area kerja (workspace canvas) |
| `--color-surface-muted` | `#F6F7F9` | Container grafik nested (panel chart `Productivity Trend`), track progress |
| `--color-surface-pill` | `#F2F2F2` | Latar pil navigasi non-aktif & pill brand |
| `--color-surface-icon` | `#EEEFF1` | Tombol ikon lingkaran (`Settings`, `Bell`, `↗`, `+`) |
| `--color-border-hairline` | `#E8E8E8` | Garis pemisah tipis `1px` tepat di bawah header bar |
| `--color-border-chip` | `#E5E7EB` | Border pil filter (`Monthly`, `Daily`, segmented `Σ / %`) |
| `--color-ink-primary` | `#141416` | Teks judul utama, angka KPI, teks pil aktif |
| `--color-ink-secondary` | `#4C4C4C` | Teks tab navigasi non-aktif, label kategori sekunder |
| `--color-ink-muted` | `#8A8E96` | Keterangan mikro (`Dynamic of changes`, `Average task progress`) |

### 2.2 Obsidian Gradient (Primary CTA & Active Nav)

Tombol hitam pada desain ini **bukan hitam flat `#000000`**, melainkan grafit bergradasi halus atas-ke-bawah agar terasa memiliki dimensi lembut:
- `background: linear-gradient(180deg, #333335 0%, #222126 55%, #1E1D22 100%)`
- Teks: `#FFFFFF`
- Bayangan: `0 6px 14px -4px rgba(20, 20, 22, 0.28)`
- Dipakai pada: **Navigasi Aktif (`Dashboard`)**, **CTA Utama (`+ New task`)**, dan **Tooltip Gelap Chart (`24h active time`)**.

### 2.3 Triad Warna Aksen & Gradien

| Aksen | Highlight Atas | Warna Inti | Bayangan / Gelap | Penggunaan Referensi |
| :--- | :--- | :--- | :--- | :--- |
| **Emerald Green** | `#71BC79` | `#0FAA28` | `#0A8A1F` | `Active Projects`, `Testing`, `Completed`, `↑` delta |
| **Electric Cobalt** | `#4890FF` | `#1A76FF` | `#125AD6` | `Total Tasks`, `Design`, `Upcoming`, `Active time` line |
| **Berry Magenta** | `#F969A7` | `#FF368B` | `#DC1F72` | `Team Members`, `Development`, `In progress`, `Pause time` line |

> [!IMPORTANT]
> **Aturan Kontras Aksesibilitas (WCAG AA):**
> Warna murni `#0FAA28` dan `#FF368B` digunakan untuk **fill gradien dengan teks/ikon putih** (`#FFFFFF`) atau garis grafik (`>= 2px`). Jika digunakan sebagai **teks di atas background putih**, turunkan lightness-nya ke `#0D8A4E` (trend naik) dan `#C82333` / `#E14949` (trend turun) agar rasio kontras tetap nyaman dibaca.

---

## 3. Tipografi & Skala Ukuran

Jenis huruf referensi berkarakter **Geometric Grotesque Sans** (`o`, `a`, `c` berbentuk geometris terbuka, terminal angka rapi). Dalam ekosistem Tailwind + Laravel Vite:
- **Primary Display & UI Font:** `'Plus Jakarta Sans'` (paling mendekati `Cognify` secara geometris, tersedia di Google/Bunny Fonts) dengan fallback `'Instrument Sans', system-ui, sans-serif`.
- **Code / Monospace (Khusus MCPC):** `'JetBrains Mono'` untuk slug URL, ID submission, limit ms/MB, dan editor C++/Python.

| Level | Ukuran (Desktop 1280–1440px) | Weight | Tracking / Line Height | Contoh di Referensi |
| :--- | :--- | :--- | :--- | :--- |
| **Brand Wordmark** | `18px` (`1.125rem`) | `600` | `-0.02em` / `1.2` | `Cognify` |
| **Page Title (H1)** | `32px–34px` (`2rem–2.125rem`) | `400`–`500` | `-0.025em` / `1.15` | `Project Management Overview` |
| **Hero Stat** | `38px–42px` (`2.375rem–2.625rem`) | `500` | `-0.03em` / `1.0`, `tabular-nums` | `70%`, `426` (tengah donut) |
| **KPI Metric** | `30px–34px` (`1.875rem–2.125rem`) | `500` | `-0.025em` / `1.05`, `tabular-nums` | `426`, `1234`, `102` |
| **Section / Card Title** | `17px–18px` (`1.0625rem–1.125rem`) | `500` | `-0.015em` / `1.3` | `Task Progress`, `Project Status` |
| **Metric Value Small** | `20px–22px` (`1.25rem–1.375rem`) | `500` | `-0.02em` / `1.2`, `tabular-nums` | `87%`, `36%`, `78%`, `126h 58m` |
| **KPI Card Label** | `13px–14px` (`0.8125rem–0.875rem`) | `500` | `0` / `1.25` (max 2 baris) | `Active` / `Projects` |
| **Nav Pill & CTA** | `13px` (`0.8125rem`) | `500` | `0` / `1` | `Dashboard`, `+ New task` |
| **Micro Caption / Chip** | `11px–12px` (`0.6875rem–0.75rem`) | `400`–`500` | `0` / `1.3` | `Dynamic of changes`, `Monthly`, `↑ 23%` |

---

## 4. Layout Grid, Proporsi Spasial & Elevasi

Pengukuran langsung dari shell referensi (`1678 × 1186 px`, diskalakan ke container desktop `1280px` dengan rasio `~0.76`):

1. **Shell & Outer Container:**
   - Latar penuh browser/body: `#F4F5F7`.
   - Lebar maksimum konten: `max-w-[1280px]` (atau `max-w-7xl`) di tengah layar dengan padding horizontal `24px–32px`.
   - Jika ditampilkan dalam mode *framed presentation/app card*: border radius `28px` (`rounded-[28px]`), overflow hidden.
2. **Top Header Strip (`height: 76px` / `h-[76px]`):**
   - Latar `#FFFFFF` penuh dengan border bawah `1px solid #E8E8E8`.
   - Layout 3-zona `flex items-center justify-between`:
     - **Kiri:** Brand pill (`bg-[#F5F5F7] rounded-full px-4 py-2 flex items-center gap-2.5`).
     - **Tengah:** Grup pil navigasi terpisah (`flex items-center gap-2.5`). Setiap tab adalah `<Link>` berbentuk pill penuh (`rounded-full px-4 py-2 text-[13px] font-medium`).
     - **Kanan:** Cluster aksi bulat (`flex items-center gap-2.5`): tombol ikon bulat `40px × 40px` (`bg-[#EEEFF1] rounded-full`) + dot notifikasi hijau `#0FAA28` (diameter `7px` dengan ring putih `1.5px`) + Avatar bulat `40px × 40px`.
3. **Page Header Bar:**
   - Margin atas `28px`, margin bawah `24px`.
   - `flex items-center justify-between gap-4`: H1 kiri + Obsidian pill CTA kanan (`px-5 py-2.5 text-[13px] font-medium`).
4. **Bento Grid System (2 Baris Utama):**
   - **Desktop (`lg`):** `grid-cols-3 gap-6` (`24px` jarak seragam horizontal & vertikal).
   - **Tablet (`md`):** `grid-cols-2 gap-5`.
   - **Mobile:** `grid-cols-1 gap-4`.
   - **Rasio Tinggi Baris:**
     - **Row 1 (KPI Summary Row):** Tinggi kompak (`min-h-[200px]`), `p-6` (`24px`), `rounded-[22px]`.
     - **Row 2 (Analytics Detail Row):** Tinggi `~2×` Row 1 (`min-h-[410px]`), `p-6` (`24px`), `rounded-[22px]`.

---

## 5. Spesifikasi Mikro Komponen (Component Blueprints)

### 5.1 KPI Summary Card (Row 1)

Struktur vertikal `flex flex-col justify-between h-full`:
1. **Header Row:**
   - Kiri: `Double-Ring Icon Badge` (`44px × 44px`, gradien + ring putih dalam `inset: 4px`, ikon stroke `1.75px` putih) + Label 2 baris (`leading-tight font-medium text-[#141416]`).
   - Kanan: Tombol lingkaran `36px × 36px` (`bg-[#EEEFF1] text-[#374151] hover:bg-[#E2E4E9]`) berisi ikon panah diagonal kanan-atas (`ArrowUpRight` 16px).
2. **Hero Value Row:**
   - Angka besar (`32px`, weight `500`, `tabular-nums`) disejajarkan dengan *superscript trend delta* di kanan atas angka (`items-start gap-1.5`):
     - Positif: `↑ 23%` (`text-[11px] font-semibold text-[#10B981] -mt-0.5`).
     - Negatif: `↓ 12%` (`text-[11px] font-semibold text-[#E14949] -mt-0.5`).
3. **Footer Row:**
   - Kiri: Ikon kecil (`14px`) + caption muted `12px` (`#8A8E96`).
   - Kanan: Bisa berupa:
     - **Timeframe Chip:** `rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-[11px] font-medium text-[#4C4C4C]` (`Monthly`), **atau**
     - **Avatar + Action Stack:** Tombol bulat `+` (`32px`, `bg-[#EEEFF1]`) diikuti avatar bulat (`32px`, foto/inisial).

### 5.2 Card A — Overlapping Hatched Metric Cards (`Task Progress`)

Komponen signature dengan 2 zona:
- **Zona Atas (2 Kolom Asimetris):**
  - Kiri: Judul (`17px` medium), angka hero `70%` (`40px` medium), sub-label `#8A8E96` (`12px`).
  - Kanan: 3 item breakdown bertumpuk vertikal (`gap-3`), masing-masing berisi pil bulat kecil (`24px`) berwarna Triad + nama kategori (`12px` `#4C4C4C`) di atas, dan persentase besar (`20px` medium) tepat di bawah.
- **Zona Bawah (Overlapping Vertical Progress Cards):**
  - 3 kartu vertikal berurutan (`flex items-end`), saling tumpang tindih ringan ke kiri (`-ml-4` pada kartu ke-2 dan ke-3, dengan `ring-2 ring-white` tipis di tepi tumpang tindih agar batasnya bersih).
  - **Tinggi Kartu** proporsional terhadap nilai maksimum absolut (`count / maxCount`).
  - **Latar Kartu:** Gradien diagonal lembut (`145deg`, warna light -> warna inti) + `rounded-2xl` (`16px`).
  - **Badge Angka Top-Left:** Pill kecil `rounded-full bg-white/22 px-2.5 py-0.5 text-[11px] font-medium text-white`.
  - **Kotak Arsiran Progres (`Hatch Overlay`):** Div absolut di bagian bawah dalam kartu (`inset-x-2 bottom-2 rounded-xl hatch-overlay-white`), dengan **tinggi = `percentage%`** dari tinggi kartu!

### 5.3 Card B — Multi-Segment Donut & Hatched Track List (`Project Status`)

1. **Header:** Judul di kiri + *Segmented Switcher Pill* di kanan (`inline-flex rounded-full border border-[#E5E7EB] p-0.5 bg-white`, ikon `Σ` dan `%`, aktif dengan latar `#F2F2F2`).
2. **Donut SVG (`176px × 176px`):**
   - `strokeWidth={14}`, `strokeLinecap="round"`, tiga segmen terpisah dengan jarak sudut jelas (`~16deg` gap putih antar segmen).
   - Tengah donut: Angka total besar (`36px` medium) + subteks `12px` muted di bawahnya.
   - **Floating Callout Tooltip:** Pill putih melayang di atas busur segmen aktif (`rounded-full bg-white px-3 py-1 shadow-tooltip flex items-center gap-1.5 text-[11px] font-semibold`) dengan dot warna segmen (`6px`).
3. **Legend Bar List (3 baris):**
   - Setiap baris memiliki header label (`12px` `#8A8E96`) di kiri dan rasio (`215/426`, `12px` medium `#141416`) di kanan.
   - Track bawah: `h-2.5 w-full rounded-full bg-[#F2F3F5] overflow-hidden`, berisi fill `rounded-full` dengan kelas `.hatch-fill-{emerald|magenta|cobalt}`.

### 5.4 Card C — Dual Spline Trend Chart (`Productivity Trend`)

1. **Header:** Judul di kiri + dropdown pill di kanan (`border border-[#E5E7EB] rounded-full px-3 py-1 text-[12px] flex items-center gap-1.5`).
2. **Nested Chart Container:**
   - Latar `#F6F7F9`, `rounded-2xl` (`16px`), `p-4`.
   - **Floating Legend Bar (di dalam panel atas):**
     - Pill 1 (Primary Series): `btn-obsidian px-3 py-1 text-[11px]` + dot `#4890FF`.
     - Pill 2 (Secondary Series): `bg-white text-[#141416] rounded-full shadow-sm px-3 py-1 text-[11px]` + dot `#FF368B`.
   - **SVG Smooth Cubic Spline (`2px` stroke):**
     - Garis grid horizontal halus (`stroke="#E5E7EB"`).
     - Garis crosshair vertikal tipis pada hari terpilih (`Wed`), dengan dot node ganda (isi solid + halo putih `3px`) di titik potong kedua kurva.
   - **X-Axis Selector Row:** Label hari (`Mon`..`Fri`, `11px`). Hari terpilih dibungkus pil aktif `bg-white border border-[#141416] text-[#141416] rounded-full px-3 py-0.5 font-medium`.
3. **Summary Footer (2 Kolom):**
   - Label muted `12px` di atas + nilai waktu besar `22px` medium + superscript delta (`↑ 14%` / `↓ 21%`).

---

## 6. Micro-Interactions & State Feedback

- **Hover Card:** Elevasi lembut `translateY(-2px)` dengan durasi `180ms` kurva `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Hover Tombol Lingkaran (`↗` & Icon Header):** Latar bergeser dari `#EEEFF1` ke `#E2E4E9`, ikon panah `↗` bergeser `translate(1px, -1px)`.
- **Interaksi Chart Hari (`Productivity Trend`):** Klik/hover pada hari (`Mon`–`Fri`) memindahkan garis vertikal crosshair, titik node halo, pill aktif X-axis, serta angka di dua pill tooltip atas secara real-time.
- **Segmented Toggle (`Σ / %`):** Mengubah tampilan angka di legend (`215/426` vs `50.5%`) dengan transisi angka halus.
- **Focus State (Aksesibilitas Keyboard):** Semua pill nav, tombol bulat, dan CTA wajib mempertahankan `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416]`.

---

## 7. Blueprint Adaptasi untuk Platform MCPC

Agar platform **MCPC** memiliki estetika **yang sangat mirip dengan referensi** tanpa kehilangan identitas Competitive Programming-nya:

| Elemen Referensi (`Cognify`) | Mapping Langsung ke Platform `MCPC` |
| :--- | :--- |
| Brand Pill (`Cognify`) | Logo geometric bracket `{M}` + wordmark **`MCPC`** |
| Nav Pills (`Dashboard`, `Calendar`, `Messages`, `Resources`) | **`Beranda`** (`Dashboard`), **`Soal`**, **`Kontes`**, **`Kursus`**, **`Leaderboard`**, **`Submissions`** |
| Right Utility Circles (Settings, Bell + green dot, Avatar) | Status Live Grader (`mcpcbox` dot hijau), Notifikasi Verdict/Klarifikasi, Avatar/Profil Peserta (+ badge verified Majalengka) |
| Title & Obsidian CTA (`Project Management Overview` + `+ New task`) | **`Dashboard Kompetisi`** / **`Arsip Soal`** + CTA Obsidian **`+ Kirim Solusi`** / **`+ Daftar Kontes`** |
| **KPI Card 1 (Emerald Badge):** `Active Projects` (`426`, `↓ 12%`) | **`Soal Terselesaikan` (`Solved Problems`)** — progres AC peserta / problem archive |
| **KPI Card 2 (Cobalt Badge):** `Total Tasks` (`1234`, `↑ 23%`) | **`Total Submission`** — total submit dengan delta mingguan |
| **KPI Card 3 (Magenta Badge):** `Team Members` (`102`, `Manage Customers` + avatars) | **`Peserta Aktif` / `Kontes Aktif`** — ringkasan peserta Majalengka Regional & avatar top rank |
| **Card 4 (`Task Progress` Hatched Overlapping Cards)** | **`Progres Kurikulum & Kesulitan Soal`** — *Easy (Emerald)*, *Medium (Cobalt)*, *Hard (Magenta)*; tinggi kartu = total soal per level, tinggi arsiran diagonal = `%` yang sudah `AC`! |
| **Card 5 (`Project Status` Donut + Hatched Bars)** | **`Distribusi Verdict Submission`** — Donut & bar berarsir untuk **`Accepted` (Emerald)**, **`Wrong Answer / TLE` (Magenta)**, **`Pending / Judging` (Cobalt)**, lengkap dengan toggle **`Σ | %`** |
| **Card 6 (`Productivity Trend` Dual Spline Chart)** | **`Aktivitas Latihan Harian`** — Kurva biru (`Submission Total`) vs kurva magenta (`Solusi Accepted`) per hari (`Sen`–`Jum` / 7 hari), crosshair interaktif, dan total waktu/streak di footer |

### Catatan Penerapan pada Halaman Lain MCPC
- **Halaman `Problems/Show` (Workspace Coding):** Pertahankan header strip `#FFFFFF` + kanvas `#F4F5F7`; tempatkan *Problem Statement* di kartu Bento kiri (`rounded-[22px] bg-white p-6`) dan *CodeMirror Editor + Submit Obsidian CTA* di kartu Bento kanan, memakai **warna Triad yang sama** untuk badge mode (`ICPC` Cobalt, `IOI` Magenta, `AC` Emerald).
- **Halaman `Contests/Scoreboard`:** Gunakan *Segmented Pill Toggle* gaya kartu `Project Status` untuk switch **`All Participants` | `Majalengka Regional`**, serta tabel bersih di dalam kartu Bento putih `#FFFFFF` dengan baris highlight lembut `#F6F7F9`.
