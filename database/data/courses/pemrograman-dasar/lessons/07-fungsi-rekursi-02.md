## Fungsi yang Memanggil Dirinya Sendiri

Setiap fungsi rekursif wajib memiliki **base case** (kondisi berhenti) agar tidak terjadi *stack overflow*.

```cpp
#include <iostream>
using namespace std;

long long faktorial(int n) {
    if (n <= 1) return 1;
    return n * faktorial(n - 1);
}

int main() {
    cout << faktorial(5) << "\n";
    return 0;
}
```
