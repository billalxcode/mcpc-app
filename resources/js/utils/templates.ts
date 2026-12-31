export const CODE_TEMPLATES: Record<string, string> = {
    cpp23: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    return 0;
}
`,
    cpp20: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    return 0;
}
`,
    cpp17: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    return 0;
}
`,
    c11: `#include <stdio.h>

int main(void) {
    return 0;
}
`,
    python3: `import sys


def main() -> None:
    data = sys.stdin.read().split()
    _ = data


if __name__ == "__main__":
    main()
`,
};

export function getStarterTemplate(languageCode: string): string {
    return CODE_TEMPLATES[languageCode] ?? CODE_TEMPLATES.cpp20;
}
