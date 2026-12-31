## Library `<cctype>` dan `substr()`

Fungsi di `<cctype>` seperti `tolower(c)`, `toupper(c)`, dan `isdigit(c)` memudahkan pengecekan karakter, sedangkan `s.substr(pos, len)` mengambil potongan string.

```cpp
#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string s = "Majalengka";
    cout << s.substr(0, 4) << "\n";
    cout << (char) tolower(s[0]) << "\n";
    return 0;
}
```
