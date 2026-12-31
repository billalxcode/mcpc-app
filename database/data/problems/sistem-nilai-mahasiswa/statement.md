## Deskripsi (Capstone Project — Console Grade Management)

Bangunlah aplikasi console **Student Grade Management System** secara modular (menggunakan fungsi, `std::vector`, `std::string`, dan percabangan — tanpa perlu OOP `class` atau database) dengan spesifikasi input/output berikut:

Diberikan data $N$ mahasiswa ($1 \le N \le 100$). Setiap data mahasiswa terdiri dari:
`NIM` (string 1 kata), `Nama` (string 1 kata), `Tugas`, `UTS`, dan `UAS` (bilangan bulat $0..100$).

Aturan perhitungan:
- **Nilai Akhir** = $0.30 \times \text{Tugas} + 0.30 \times \text{UTS} + 0.40 \times \text{UAS}$
- **Grade:**
  - `>= 85.0` -> `A`
  - `>= 75.0` -> `B`
  - `>= 65.0` -> `C`
  - `>= 50.0` -> `D`
  - `< 50.0` -> `E`

Setelah $N$ data mahasiswa, diberikan $Q$ query pencarian berdasarkan `NIM`.

## Format Masukan

- Baris 1: $N$ dan $Q$
- $N$ baris berikutnya: `<NIM> <Nama> <Tugas> <UTS> <UAS>`
- $Q$ baris berikutnya: `<NIM_target>`

## Format Keluaran

1. $N$ baris rekap mahasiswa sesuai urutan input: `<NIM> <Nama> <Nilai_Akhir_2_desimal> <Grade>`
2. 1 baris statistik kelas: `RATA=<avg_2_desimal> MAX=<Nama_tertinggi> MIN=<Nama_terendah>` (jika seri nilai akhir, pilih mahasiswa yang muncul lebih dulu)
3. $Q$ baris hasil pencarian NIM: `<Nama> <Nilai_Akhir_2_desimal> <Grade>` atau `TIDAK_DITEMUKAN` jika NIM tidak ada.
