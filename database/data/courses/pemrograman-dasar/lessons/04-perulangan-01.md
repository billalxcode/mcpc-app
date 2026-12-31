## Mengulang Perintah Secara Terstruktur

Gunakan `for` saat jumlah iterasi sudah diketahui, dan `while` saat iterasi bergantung pada kondisi dinamis.

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    long long total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    cout << total << "\n";
    return 0;
}
```
