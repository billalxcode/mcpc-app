okee, mari kita desain kurikulum untuk kursus dasar C++, saya ingin membagi menjadi 3 kursus untuk C++. Kemudian saya ingin dibagi menjadi 3 kategori pembelajaran antara lain reading, practice, dan test.

1. Pemrograman Dasar C++ Bagian 1: Fundamental
2. Pemrograman Dasar C++ Bagian 2: Object Oriented Programming
3. Pemrograman Dasar C++ Bagian 3: Modern C++ dan Software Engineering

gunakan standar C++20

berikut untuk fundamental C++
Komponen	Keterangan
Nama	C++ Essentials 1
Level	Beginner
Durasi	12 minggu
Prasyarat	Tidak ada
Bahasa	C++20
Format	Text, demonstration, practical lab, quiz, examination
Proyek akhir	Console-based Student Grade Management System
Deskripsi kursus
Kursus ini memperkenalkan peserta kepada dasar-dasar pemrograman menggunakan C++. Peserta akan mempelajari cara berpikir secara komputasional, merancang algoritma, memahami struktur program, menggunakan variabel, mengendalikan alur program, hingga membangun program berbasis fungsi dan struktur data sederhana.

Kursus ini tidak mengasumsikan peserta sudah mempunyai pengalaman pemrograman.
Learning outcomes
Setelah menyelesaikan kursus ini, peserta diharapkan mampu:
1. Memahami konsep dasar pemrograman dan algoritma.
2. Memahami proses kompilasi dan eksekusi program C++.
3. Menulis program C++ sederhana secara mandiri.
4. Menggunakan variabel dan berbagai tipe data.
5. Mengoperasikan ekspresi aritmatika dan logika.
6. Menggunakan conditional statements.
7. Menggunakan berbagai jenis perulangan.
8. Membuat dan menggunakan fungsi.
9. Menggunakan array, vector dasar, dan string.
10. Mengimplementasikan algoritma pencarian dan pengurutan dasar.
11. Melakukan debugging sederhana.
12. Membangun aplikasi console sederhana.
B. Silabus dan materi pembelajaran
MODULE 01 — Introduction to Programming and C++
Tujuan: Memahami apa itu pemrograman, bagaimana komputer menjalankan program, dan bagaimana memulai pengembangan menggunakan C++.

Materi text:

1. Introduction to Computer Programming
- Definisi programming.
- Apa itu source code?
- Apa itu program?
- Programming language.
- High-level language dan low-level language.
- Compiled language dan interpreted language.
- Peran C++ dalam dunia pemrograman.
2. Introduction to C++
- Sejarah singkat C++.
- Karakteristik C++.
- C++ sebagai general-purpose programming language.
- Penggunaan C++ di software engineering.
- C++ untuk system programming, game development, embedded systems, dan aplikasi desktop.
3. Understanding the Development Environment
- Text editor dan IDE.
- Compiler.
- Linker.
- Source file.
- Object file.
- Executable file.
- Build process.
- Compile-time errors.
- Linker errors.
- Runtime errors.
4. Introduction to the C++ Compilation Process
- Preprocessing.
- Compilation.
- Assembly.
- Linking.
- Execution.
Praktik:
- Menginstal compiler GCC atau Clang.
- Mengonfigurasi development environment.
- Membuat file main.cpp.
- Menulis program Hello World.
- Mengompilasi program menggunakan command line.
- Menjalankan executable.
- Mengidentifikasi compile error.
- Mengubah source code dan melakukan kompilasi ulang.
Tes dan evaluasi:
- Quiz: konsep dasar programming.
- Tes identifikasi perbedaan compiler, linker, dan executable.
- Praktik: membuat program Hello World tanpa mengikuti tutorial.
- Tes: menjelaskan alur source code hingga executable.


MODULE 02 — Algorithm and Basic Program Structure
Tujuan: Memahami bagaimana sebuah masalah diterjemahkan menjadi instruksi yang dapat dieksekusi oleh komputer.

Materi text:

1. Introduction to Algorithms
- Definisi algoritma.
- Karakteristik algoritma.
- Input, process, dan output.
- Sequential execution.
- Problem-solving methodology.
- Decomposition of problems.
2. Algorithm Representation
- Natural language.
- Pseudocode.
- Flowchart.
- Flowchart symbols.
- Sequence structure.
- Decision structure.
- Repetition structure.
3. C++ Program Structure
- Header files.
- #include.
- main() function.
- Statements.
- Expressions.
- Blocks.
- Semicolons.
- Comments.
- return 0.
4. Basic Input and Output
- std::cout.
- std::cin.
- std::endl.
- Newline character \n.
- Output formatting dasar.
5. Namespace
- Konsep namespace.
- std namespace.
- Scope resolution operator ::.
- Mengapa sebaiknya tidak menggunakan using namespace std; secara sembarangan.
Praktik:
- Membuat pseudocode menghitung luas persegi panjang.
- Membuat flowchart menghitung luas lingkaran.
- Membuat program menampilkan biodata.
- Membuat program menampilkan beberapa baris teks.
- Membuat program dengan beberapa operasi output.
- Mengubah pseudocode menjadi program C++.
Tes dan evaluasi:
- Quiz tentang algoritma dan struktur program.
- Mengidentifikasi kesalahan sintaks program.
- Menggambar flowchart dari permasalahan sederhana.
- Praktik membuat program biodata.
- Tes menerjemahkan flowchart ke dalam C++.

MODULE 03 — Variables, Constants, and Data Types
Tujuan: Memahami bagaimana data direpresentasikan dan disimpan dalam program.

Materi text:

1. Introduction to Variables
- Pengertian variabel.
- Identifier.
- Variable declaration.
- Variable initialization.
- Variable assignment.
- Naming conventions.
- Scope pengenalan.
2. Primitive Data Types
- int.
- float.
- double.
- char.
- bool.
- void sebagai tipe khusus.
3. Type Modifiers
- signed.
- unsigned.
- short.
- long.
- Perbedaan ukuran tipe data.
- sizeof.
4. Constants
- const.
- Literal constants.
- Konstanta dalam program.
- Penggunaan nilai konstan untuk menghindari magic numbers.
5. Type Systems
- Static typing.
- Strongly typed programming.
- Type compatibility.
- Integer representation.
- Floating-point representation.
- Batas representasi nilai.
- Overflow pengenalan.
6. Type Deduction
- auto dasar.
- Kapan menggunakan deklarasi tipe eksplisit.
- Kapan menggunakan auto.
Praktik:
- Membuat variabel untuk biodata.
- Menggunakan berbagai tipe data.
- Menghitung ukuran tipe data menggunakan sizeof.
- Membandingkan tipe float dan double.
- Membuat program perhitungan umur.
- Membuat program konversi satuan.
- Mengidentifikasi kesalahan tipe data.
Tes dan evaluasi:
- Quiz tipe data.
- Menentukan tipe data yang tepat berdasarkan permasalahan.
- Tes output: memprediksi hasil program berdasarkan deklarasi variabel.
- Praktik membuat program kalkulator luas dan keliling.

MODULE 04 — Input, Output, and Type Conversion
Tujuan: Mengolah data masukan dan menghasilkan informasi sesuai kebutuhan pengguna.

Materi text:

1. Standard Input and Output
- Input menggunakan std::cin.
- Output menggunakan std::cout.
- Error output menggunakan std::cerr.
- Input stream.
- Output stream.
2. Input Techniques
- Single input.
- Multiple input.
- Integer input.
- Floating-point input.
- Character input.
- String input.
3. String Input
- std::string.
- std::getline().
- Perbedaan cin dan getline.
- Masalah newline yang tersisa.
- std::ws.
4. Output Formatting
- std::fixed.
- std::setprecision.
- std::setw.
- std::left.
- std::right.
- Header <iomanip>.
5. Type Conversion
- Implicit conversion.
- Explicit conversion.
- static_cast.
- Integer division.
- Floating-point division.
- Data loss akibat konversi.
6. Basic Input Validation
- Memeriksa input.
- Input tidak sesuai tipe.
- std::cin.fail().
- std::cin.clear().
- std::cin.ignore().
Praktik:
- Membuat program input biodata.
- Membuat program perhitungan gaji.
- Membuat program konversi Celsius ke Fahrenheit.
- Membuat output tabel menggunakan iomanip.
- Membuat form input sederhana.
- Membuat program yang dapat menangani input tidak valid.
Tes dan evaluasi:
- Quiz input/output.
- Tes menentukan output berdasarkan input tertentu.
- Praktik program kasir sederhana.
- Tes memperbaiki masalah cin dan getline.
MODULE 05 — Operators and Expressions
Tujuan: Memahami cara melakukan operasi terhadap data dan membangun ekspresi logika.

Materi text:

1. Arithmetic Operators
- Addition +.
- Subtraction -.
- Multiplication *.
- Division /.
- Modulus %.
2. Assignment Operators
- =.
- +=.
- -=.
- *=.
- /=.
- %=.
3. Comparison Operators
- ==.
- !=.
- >.
- <.
- >=.
- <=.
4. Logical Operators
- Logical AND &&.
- Logical OR ||.
- Logical NOT !.
- Truth table.
- Short-circuit evaluation.
5. Increment and Decrement
- Prefix increment.
- Postfix increment.
- Prefix decrement.
- Postfix decrement.
6. Bitwise Operators
- AND &.
- OR |.
- XOR ^.
- NOT ~.
- Left shift <<.
- Right shift >>.
- Binary representation dasar.
7. Operator Precedence
- Urutan prioritas operator.
- Associativity.
- Parentheses.
- Evaluasi ekspresi.
- Kesalahan akibat precedence.
Praktik:
- Kalkulator empat operasi.
- Program menghitung diskon.
- Program menentukan bilangan genap/ganjil.
- Program menghitung sisa pembagian.
- Program evaluasi ekspresi.
- Program menggunakan operasi bitwise sederhana.
- Latihan memprediksi hasil ekspresi.
Tes dan evaluasi:
- Quiz operator.
- Tes evaluasi ekspresi.
- Tes menemukan kesalahan precedence.
- Praktik kalkulator sederhana.
MODULE 06 — Conditional Statements and Decision Making
Tujuan: Membuat program yang mampu mengambil keputusan berdasarkan kondisi.

Materi text:

1. Introduction to Control Flow
- Sequential execution.
- Conditional execution.
- Decision making.
2. If Statement
- Struktur if.
- Boolean condition.
- Condition evaluation.
3. If-Else Statement
- Percabangan dua kondisi.
- Multiple conditions.
- Nested condition.
4. Else-If Ladder
- Banyak kemungkinan kondisi.
- Urutan evaluasi kondisi.
- Menghindari kondisi yang saling bertentangan.
5. Switch Statement
- switch.
- case.
- break.
- default.
- Penggunaan enum sederhana sebagai pilihan.
6. Conditional Operator
- Ternary operator ?:.
- Penggunaan ternary yang tepat.
7. Compound Conditions
- Kombinasi AND dan OR.
- Operator NOT.
- Complex boolean expressions.
- Truth table.
Praktik:
- Program menentukan bilangan positif, negatif, atau nol.
- Program menentukan ganjil atau genap.
- Sistem penilaian mahasiswa.
- Program menentukan kategori umur.
- Sistem login sederhana berbasis input.
- Menu kalkulator menggunakan switch.
- Program menentukan tahun kabisat.
Tes dan evaluasi:
- Quiz conditional statements.
- Tes membuat flowchart keputusan.
- Tes membaca dan memprediksi hasil nested if.
- Ujian praktik membuat sistem penilaian mahasiswa.
Midterm Examination
Ujian tengah semester dilaksanakan setelah module 06.

Cakupan:
- Konsep dasar pemrograman.
- Kompilasi C++.
- Algoritma.
- Struktur program.
- Variabel dan tipe data.
- Input/output.
- Operator.
- Conditional statements.
Format:
- 30% soal teori.
- 30% tracing dan analisis kode.
- 40% ujian praktik pemrograman.
MODULE 07 — Loops and Iteration
Tujuan: Menguasai mekanisme pengulangan untuk menyelesaikan permasalahan yang membutuhkan eksekusi instruksi berulang.

Materi text:

1. Introduction to Iteration
- Repetition.
- Loop control.
- Loop condition.
- Infinite loop.
2. For Loop
- Initialization.
- Condition.
- Increment/decrement.
- Loop execution order.
3. While Loop
- Entry-controlled loop.
- Condition-based repetition.
- Penggunaan while.
4. Do-While Loop
- Exit-controlled loop.
- Perbedaan while dan do-while.
5. Nested Loops
- Nested for.
- Nested while.
- Loop di dalam loop.
- Mengontrol iterasi bertingkat.
6. Loop Control Statements
- break.
- continue.
- Nested loop control.
7. Looping Strategies
- Counter-controlled loop.
- Sentinel-controlled loop.
- Flag-controlled loop.
- Accumulator.
- Loop termination.
8. Common Loop Errors
- Off-by-one error.
- Infinite loop.
- Incorrect condition.
- Incorrect initialization.
Praktik:
- Mencetak angka 1–100.
- Menampilkan bilangan genap dan ganjil.
- Menghitung faktorial.
- Menghitung jumlah digit.
- Membalik angka.
- Membuat tabel perkalian.
- Menampilkan pola persegi dan segitiga.
- Membuat pola piramida.
- Membuat pola menggunakan nested loop.
- Membuat menu interaktif dengan perulangan.
Tes dan evaluasi:
- Quiz jenis perulangan.
- Tes tracing nested loop.
- Mengidentifikasi infinite loop.
- Membuat pola tertentu berdasarkan ukuran input.
- Ujian praktik membuat program menu interaktif.
MODULE 08 — Functions and Modular Programming
Tujuan: Memahami bagaimana membagi program menjadi bagian-bagian kecil yang dapat digunakan kembali.

Materi text:

1. Introduction to Functions
- Pengertian fungsi.
- Manfaat fungsi.
- Function declaration.
- Function definition.
- Function call.
2. Function Components
- Return type.
- Function name.
- Parameters.
- Arguments.
- Return statement.
3. Function Types
- Function without parameter.
- Function with parameter.
- Function with return value.
- Function without return value (void).
4. Function Scope
- Local variables.
- Global variables.
- Block scope.
- Function scope pengenalan.
- Lifetime variabel dasar.
5. Parameter Passing
- Pass by value.
- Efek perubahan nilai parameter.
- Pengenalan pass by reference.
6. Modular Programming
- Problem decomposition.
- Membagi tanggung jawab fungsi.
- Reusability.
- Mengurangi duplikasi kode.
7. Recursion Introduction
- Konsep recursive function.
- Base case.
- Recursive case.
- Call stack secara pengenalan.
Praktik:
- Membuat fungsi penjumlahan.
- Membuat fungsi pengurangan dan perkalian.
- Membuat fungsi menentukan bilangan prima.
- Membuat fungsi menghitung faktorial.
- Membuat fungsi konversi satuan.
- Membuat kalkulator menggunakan beberapa fungsi.
- Memecah program panjang menjadi fungsi-fungsi kecil.
Tes dan evaluasi:
- Quiz tentang fungsi.
- Tes menentukan parameter dan return type.
- Tes tracing pemanggilan fungsi.
- Praktik membuat kalkulator modular.
- Tes menjelaskan perbedaan deklarasi dan definisi fungsi.
MODULE 09 — Arrays and Basic Collections
Tujuan: Memahami cara menyimpan dan mengelola sekumpulan data.

Materi text:

1. Introduction to Arrays
- Konsep array.
- Elemen array.
- Array index.
- Array size.
- Array initialization.
2. One-Dimensional Arrays
- Deklarasi array.
- Akses elemen.
- Traversing.
- Updating.
- Searching.
- Array bounds.
3. Array Operations
- Sum.
- Average.
- Minimum.
- Maximum.
- Counting.
- Reversing.
- Copying.
4. Array and Loops
- Iterasi array dengan for.
- Iterasi dengan range-based for dasar.
- Nested iteration.
5. Introduction to std::vector
- Konsep dynamic array.
- std::vector.
- push_back().
- size().
- at().
- pop_back().
- Perbedaan array statis dan vector.
Praktik:
- Input 10 angka dan menghitung rata-rata.
- Menentukan nilai terbesar dan terkecil.
- Membalik urutan array.
- Mencari angka tertentu.
- Menghitung frekuensi elemen.
- Mengelola daftar nilai menggunakan vector.
- Membuat program statistik sederhana.
Tes dan evaluasi:
- Quiz array.
- Tes tracing array index.
- Tes menemukan out-of-bounds access.
- Praktik membuat program analisis nilai mahasiswa.
MODULE 10 — Strings and Multidimensional Arrays
Tujuan: Mengolah data teks dan memahami struktur array multidimensi.

Materi text:

1. Introduction to Strings
- Character.
- String.
- std::string.
- String initialization.
- String concatenation.
2. String Operations
- length().
- size().
- empty().
- append().
- substr().
- find().
- replace().
- erase().
- String comparison.
3. Character Operations
- Header <cctype>.
- std::toupper().
- std::tolower().
- std::isdigit().
- std::isalpha().
4. Multidimensional Arrays
- Two-dimensional arrays.
- Rows and columns.
- Matrix representation.
- Array initialization.
5. Matrix Operations
- Matrix traversal.
- Matrix addition.
- Matrix subtraction.
- Diagonal elements.
- Matrix transpose.
Praktik:
- Menghitung panjang teks.
- Menghitung jumlah huruf vokal dan konsonan.
- Membalik teks.
- Memeriksa palindrome sederhana.
- Menghitung jumlah karakter tertentu.
- Mengubah teks menjadi uppercase/lowercase.
- Membuat tabel menggunakan 2D array.
- Menjumlahkan dua matriks.
- Menampilkan diagonal matriks.
Tes dan evaluasi:
- Quiz string.
- Quiz multidimensional arrays.
- Tes menentukan hasil operasi string.
- Praktik program pengolah teks sederhana.
- Praktik operasi matriks.
MODULE 11 — Basic Algorithms, Searching, and Sorting
Tujuan: Memahami pola algoritma untuk mengolah dan mencari data.

Materi text:

1. Introduction to Problem-Solving Algorithms
- Algoritma dan kompleksitas secara intuitif.
- Input size.
- Efisiensi algoritma.
- Pengenalan Big O.
2. Searching Algorithms
- Linear Search.
- Cara kerja Linear Search.
- Best, average, dan worst case secara intuitif.
- Binary Search.
- Syarat Binary Search.
- Perbandingan Linear Search dan Binary Search.
3. Sorting Algorithms
- Pengertian sorting.
- Ascending.
- Descending.
- Bubble Sort.
- Selection Sort.
- Perbandingan mekanisme sorting.
4. Algorithm Analysis
- Perhitungan langkah.
- Iterasi.
- Jumlah perbandingan.
- Jumlah pertukaran.
- Pengenalan kompleksitas waktu.
5. Debugging Fundamentals
- Syntax errors.
- Logic errors.
- Runtime errors.
- Membaca compiler diagnostics.
- Menggunakan debugger.
- Breakpoints.
- Step over dan step into.
Praktik:
- Implementasi Linear Search.
- Implementasi Binary Search.
- Implementasi Bubble Sort.
- Implementasi Selection Sort.
- Melakukan sorting data secara ascending dan descending.
- Membandingkan hasil sorting.
- Menemukan bug pada program yang disediakan.
- Menggunakan debugger untuk mengikuti jalannya program.
Tes dan evaluasi:
- Quiz searching dan sorting.
- Tes simulasi algoritma secara manual.
- Tes menghitung jumlah iterasi.
- Tes menjelaskan perbedaan Linear Search dan Binary Search.
- Praktik implementasi algoritma pencarian dan pengurutan.
MODULE 12 — Integration, Testing, and Final Project
Tujuan: Mengintegrasikan materi Essentials 1 menjadi sebuah aplikasi sederhana.

Materi text:

1. Introduction to Program Integration
- Menggabungkan fungsi.
- Menggunakan struktur kontrol.
- Mengolah kumpulan data.
- Mengorganisasi alur program.
2. Basic Software Testing
- Test case.
- Expected output.
- Actual output.
- Positive test.
- Negative test.
- Boundary test.
3. Debugging and Code Review
- Mencari bug.
- Menguji input ekstrem.
- Memperbaiki logic error.
- Membaca kode orang lain.
- Naming conventions.
- Code readability.
4. Project Development
- Analisis kebutuhan.
- Perancangan algoritma.
- Pseudocode.
- Flowchart.
- Implementasi.
- Pengujian.
- Dokumentasi.
Praktik dan final project:
Final Project
Student Grade Management System — Console Application

Aplikasi sederhana untuk mengelola data dan nilai mahasiswa.

Fitur wajib:
- Memasukkan nama mahasiswa.
- Memasukkan NIM.
- Memasukkan nilai tugas, UTS, dan UAS.
- Menghitung nilai akhir.
- Menentukan grade.
- Menampilkan seluruh data mahasiswa.
- Menghitung rata-rata kelas.
- Menentukan nilai tertinggi dan terendah.
- Mencari mahasiswa berdasarkan NIM.
- Menampilkan menu interaktif.
- Melakukan validasi input.
Batasan teknologi:
- Menggunakan variabel.
- Conditional statements.
- Loops.
- Functions.
- Arrays atau vector.
- Strings.
Belum diwajibkan menggunakan class, inheritance, database, ataupun GUI.

Tes dan evaluasi:
- Final written examination.
- Final practical examination.
- Source code review.
- Presentasi proyek.
- Demonstrasi aplikasi.
- Pengujian oleh instruktur menggunakan test case yang tidak diberikan sebelumnya.
C. Kompetensi akhir Essentials 1
Peserta dinyatakan menguasai Essentials 1 apabila mampu membuat program console sederhana secara mandiri tanpa terus-menerus mengikuti tutorial.

Contoh kemampuan yang harus dimiliki:
- Membangun kalkulator.
- Membuat sistem penilaian.
- Mengolah array dan string.
- Membuat menu interaktif.
- Mengimplementasikan sorting dan searching dasar.
- Menemukan dan memperbaiki bug sederhana.

