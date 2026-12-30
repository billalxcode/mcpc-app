pub fn compare_outputs(actual: &str, expected: &str) -> bool {
    normalize_lines(actual) == normalize_lines(expected)
}

fn normalize_lines(text: &str) -> Vec<String> {
    let mut lines: Vec<String> = text
        .replace("\r\n", "\n")
        .split('\n')
        .map(|line| line.trim_end().to_string())
        .collect();
    while lines.last().is_some_and(|l| l.is_empty()) {
        lines.pop();
    }
    lines
}
