## Bekerja dengan Teks Menggunakan `std::string`

`cin >> s` membaca satu kata (berhenti di spasi), sedangkan `getline(cin, s)` membaca satu baris penuh.
Panjang string diperoleh melalui `s.size()`, dan karakter ke-$i$ diakses lewat `s[i]`.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;
    cout << "Panjang: " << s.size() << "\n";
    cout << "Huruf pertama: " << s[0] << "\n";
    return 0;
}
```
