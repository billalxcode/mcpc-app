## Mempercepat `cin` dan `cout`

Pada soal pemrograman kompetitif dengan $10^5$ baris masukan atau lebih, tambahkan dua baris berikut di awal `main()`:

```cpp
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int x;
    cin >> x;
    cout << "Nilai x = " << x << "\n";
    return 0;
}
```

Gunakan `"\n"` alih-alih `endl`, karena `endl` memaksa buffer dicetak (*flush*) setiap baris dan jauh lebih lambat.
