## Mengenal Tipe Data di C++

Memilih tipe data yang tepat mencegah kesalahan *integer overflow*:
- `int` (32-bit): rentang sekitar $-2 \times 10^9$ hingga $2 \times 10^9$.
- `long long` (64-bit): rentang hingga $\pm 9 \times 10^{18}$. Gunakan ini saat mengalikan dua bilangan $\le 10^9$.
- `double`: bilangan desimal presisi ganda (sekitar 15 digit signifikan).
- `char`: satu karakter ASCII seperti `'A'` atau `'7'`.
- `bool`: nilai kebenaran `true` atau `false`.

```cpp
#include <iostream>
using namespace std;

int main() {
    long long p = 1000000000LL;
    long long l = 1000000000LL;
    cout << p * l << "\n";
    return 0;
}
```
