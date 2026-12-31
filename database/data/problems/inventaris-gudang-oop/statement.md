Implementasikan sistem inventaris gudang berbasis class `Gudang` menggunakan `std::map<std::string, int>` untuk menyimpan stok barang. Proses $Q$ perintah:
- `TAMBAH nama jumlah`: menambah stok barang `nama` sebanyak `jumlah`.
- `AMBIL nama jumlah`: mengurangi stok barang `nama` sebanyak `jumlah` jika stok saat ini $\ge$ `jumlah` (jika kurang atau barang belum ada, abaikan).

Setelah semua perintah diproses, cetak semua barang yang stoknya $> 0$ terurut alfabetis (`nama stok`). Jika gudang kosong, cetak `KOSONG`.

### Format Masukan
Baris pertama berisi bilangan bulat $Q$ ($1 \le Q \le 100$).  
$Q$ baris berikutnya berisi perintah `TAMBAH nama jumlah` atau `AMBIL nama jumlah`.

### Format Keluaran
Setiap barang dengan stok $> 0$ dicetak pada baris terpisah dalam format `nama stok`, urut alfabetis. Jika tidak ada, cetak `KOSONG`.
