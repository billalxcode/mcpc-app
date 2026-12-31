## Mengontrol Alur Perulangan

- `continue` melompati sisa kode pada iterasi saat ini dan lanjut ke iterasi berikutnya.
- `break` menghentikan perulangan terdalam secara langsung.

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 5; i++) {
        if (i == 3) continue;
        if (i == 5) break;
        cout << i << " ";
    }
    cout << "\n";
    return 0;
}
```
