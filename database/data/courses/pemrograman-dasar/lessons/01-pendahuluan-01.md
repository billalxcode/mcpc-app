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
