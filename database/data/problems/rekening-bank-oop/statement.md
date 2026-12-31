Rancanglah class `RekeningBank` dengan atribut `saldo` bersifat `private` (inisialisasi awal `0`). Tersedia $Q$ transaksi bertipe:
- `SETOR X`: menambah saldo sebesar $X$ ($X > 0$).
- `TARIK X`: mengurangi saldo sebesar $X$ **hanya jika** `saldo >= X`. Jika tidak cukup, transaksi diabaikan.

Setelah seluruh transaksi selesai, cetak saldo akhir rekening.

### Format Masukan
Baris pertama berisi bilangan bulat $Q$ ($1 \le Q \le 100$).  
$Q$ baris berikutnya berisi perintah `SETOR X` atau `TARIK X` ($1 \le X \le 10^6$).

### Format Keluaran
Satu bilangan bulat yang menyatakan saldo akhir.
