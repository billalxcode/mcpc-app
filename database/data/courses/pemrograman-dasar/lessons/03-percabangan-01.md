## Mengambil Keputusan dengan `if`

Operator perbandingan di C++ meliputi `==`, `!=`, `<`, `<=`, `>`, `>=`, serta operator logika `&&` (DAN), `||` (ATAU), dan `!` (TIDAK).

```cpp
#include <iostream>
using namespace std;

int main() {
    int nilai;
    cin >> nilai;

    if (nilai >= 85) {
        cout << "A\n";
    } else if (nilai >= 70) {
        cout << "B\n";
    } else {
        cout << "C\n";
    }
    return 0;
}
```
