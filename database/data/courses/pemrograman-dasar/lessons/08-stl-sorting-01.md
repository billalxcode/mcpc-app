## Mengurutkan Data dengan `std::sort`

`sort(a.begin(), a.end())` berjalan dalam kompleksitas waktu $O(N \log N)$, sanggup mengurutkan $10^5$ elemen dalam puluhan milidetik.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {5, 1, 4, 2, 8};
    sort(v.begin(), v.end());
    for (int x : v) cout << x << " ";
    cout << "\n";
    return 0;
}
```
