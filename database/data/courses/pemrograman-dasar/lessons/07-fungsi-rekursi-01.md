## Memecah Kode dengan Fungsi

- **Pass by value (`int x`)**: fungsi menerima salinan nilai, perubahan tidak memengaruhi variabel asli.
- **Pass by reference (`vector<int>& v`)**: fungsi mengakses data asli secara langsung tanpa menyalin memori besar.

```cpp
#include <iostream>
using namespace std;

void tukar(int& a, int& b) {
    int tmp = a;
    a = b;
    b = tmp;
}

int main() {
    int x = 3, y = 9;
    tukar(x, y);
    cout << x << " " << y << "\n";
    return 0;
}
```
