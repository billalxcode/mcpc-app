## Menyimpan Banyak Data Sekaligus

Array menyimpan kumpulan elemen bertipe sama secara berurutan di memori dengan indeks mulai dari `0`.
Jika $N \le 10^5$ dan setiap elemen $A_i \le 10^9$, total penjumlahan mencapai $10^{14}$, sehingga variabel akumulator harus bertipe `long long`.

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        total += x;
    }
    cout << total << "\n";
    return 0;
}
```
