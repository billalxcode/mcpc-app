const CPP_DEFAULT = `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    return 0;
}
`;

const PYTHON_DEFAULT = `import sys


def main() -> None:
    data = sys.stdin.read().split()
    _ = data


if __name__ == "__main__":
    main()
`;

export const CODE_TEMPLATES: Record<string, string> = {
    cpp23: CPP_DEFAULT,
    cpp20: CPP_DEFAULT,
    cpp17: CPP_DEFAULT,
    c11: `#include <stdio.h>

int main(void) {
    return 0;
}
`,
    python3: PYTHON_DEFAULT,
    pypy3: PYTHON_DEFAULT,
    rust: `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    let _ = io::stdin().read_to_string(&mut input);
}
`,
    go: `package main

import (
    "bufio"
    "os"
)

func main() {
    in := bufio.NewReader(os.Stdin)
    _ = in
}
`,
    java: `import java.io.BufferedReader;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        _ = br.readLine();
    }
}
`,
};

export function getStarterTemplate(languageCode: string): string {
    return CODE_TEMPLATES[languageCode] ?? CODE_TEMPLATES.cpp20;
}
