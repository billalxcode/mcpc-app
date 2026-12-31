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
