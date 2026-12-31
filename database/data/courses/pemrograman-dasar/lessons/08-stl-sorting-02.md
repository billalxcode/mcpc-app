## Struktur Data Pencarian Cepat ($O(\log N)$)

- `set<int>`: menyimpan kumpulan nilai unik secara terurut otomatis.
- `map<string, int>`: menyimpan pasangan *key-value* (misalnya menghitung frekuensi kata).

```cpp
#include <iostream>
#include <map>
#include <set>
using namespace std;

int main() {
    set<int> unik = {3, 1, 3, 2};
    map<string, int> skor;
    skor["andi"] = 100;
    cout << unik.size() << " " << skor["andi"] << "\n";
    return 0;
}
```
