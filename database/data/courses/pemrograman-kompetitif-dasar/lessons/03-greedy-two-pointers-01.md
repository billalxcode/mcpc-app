## Dua Pointer dari Ujung Kiri dan Kanan

Untuk mencari dua bilangan berjumlah $K$ pada array terurut, gerakkan pointer kiri `l` maju jika jumlah $< K$, dan pointer kanan `r` mundur jika jumlah $> K$ dalam $O(N)$.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {1, 2, 4, 7, 11};
    int l = 0, r = 4, k = 9;
    while (l < r) {
        int sum = a[l] + a[r];
        if (sum == k) { cout << "YA\n"; return 0; }
        if (sum < k) l++; else r--;
    }
    cout << "TIDAK\n";
    return 0;
}
```
