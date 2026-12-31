## Operator Penting

- `+`, `-`, `*`, `/` melakukan operasi dasar. Pembagian dua `int` membuang sisa desimal (`7 / 2 == 3`).
- `%` (**modulo**) menghasilkan sisa pembagian (`7 % 2 == 1`).
- Untuk pembagian desimal dari bilangan bulat, lakukan *type casting*: `(double) a / b`.

```cpp
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int a = 7, b = 2;
    cout << a / b << " sisa " << a % b << "\n";
    cout << fixed << setprecision(2) << (double) a / b << "\n";
    return 0;
}
```
