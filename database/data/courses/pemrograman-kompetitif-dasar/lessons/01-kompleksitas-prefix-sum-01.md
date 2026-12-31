## Mengukur Efisiensi Algoritma

Di C++, mesin grader mampu menjalankan sekitar $10^8$ operasi sederhana per detik. Jika $N = 10^5$, algoritma $O(N^2)$ butuh $10^{10}$ operasi (TLE), sedangkan $O(N \log N)$ atau $O(N)$ selesai dalam milidetik.

```cpp
#include <iostream>
using namespace std;

int main() {
    long long n = 100000;
    cout << n * (n + 1) / 2 << "\n";
    return 0;
}
```
