## Memangkas Ruang Pencarian Setengahnya ($O(\log N)$)

Pada array terurut, `lower_bound(v.begin(), v.end(), x)` mencari elemen pertama $\ge x$.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {1, 3, 3, 7, 9};
    auto it = lower_bound(v.begin(), v.end(), 3);
    cout << (it - v.begin()) << "\n";
    return 0;
}
```
