## Menjelajah Graf Secara Berlapis

Graf umumnya disimpan sebagai *Adjacency List* `vector<vector<int>> adj(n + 1)` dan ditelusuri jarak terpendeknya dengan `queue` (BFS) dalam $O(V + E)$.

```cpp
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    vector<vector<int>> adj = {{}, {2, 3}, {1}, {1}};
    queue<int> q;
    q.push(1);
    cout << "Mulai BFS dari simpul " << q.front() << "\n";
    return 0;
}
```
