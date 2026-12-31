## Teknik Prekomputasi Prefix Sum

Dengan menyimpan `pref[i] = pref[i - 1] + a[i]`, jumlah rentang $[L, R]$ dihitung dalam $O(1)$ lewat `pref[R] - pref[L - 1]`.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<long long> a = {0, 2, 4, 1, 3, 5};
    vector<long long> pref(6, 0);
    for (int i = 1; i <= 5; i++) pref[i] = pref[i - 1] + a[i];
    cout << pref[5] - pref[1] << "\n";
    return 0;
}
```
