## `std::vector`: Array Dinamis di C++

`vector<T>` dapat menyesuaikan ukuran secara dinamis dan aman saat dilewatkan ke fungsi.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }
    for (int x : a) {
        cout << x << " ";
    }
    cout << "\n";
    return 0;
}
```
