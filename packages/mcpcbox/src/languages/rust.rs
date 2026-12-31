use std::path::Path;

use super::{CompileCommandSpec, LanguageDriver, RunCommandSpec};

pub struct RustDriver;

const FORBIDDEN_RUST_PATTERNS: &[&str] = &[
    "include_str!",
    "include_bytes!",
    "include!",
    "option_env!",
    "env!",
    "#[path",
];

impl LanguageDriver for RustDriver {
    fn code(&self) -> &'static str {
        "rust"
    }

    fn source_filename(&self) -> &'static str {
        "main.rs"
    }

    fn validate_source(&self, source_code: &str) -> Option<String> {
        let compact: String = source_code.chars().filter(|c| !c.is_whitespace()).collect();
        if FORBIDDEN_RUST_PATTERNS.iter().any(|pat| compact.contains(pat)) {
            return Some("Blocked unsafe compile-time macro or path attribute.".into());
        }
        None
    }

    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec> {
        let src = work_dir.join("main.rs").to_string_lossy().into_owned();
        let bin = work_dir.join("main").to_string_lossy().into_owned();
        let args = vec!["--edition".into(), "2021".into(), "-O".into(), src, "-o".into(), bin];
        Some(CompileCommandSpec { program: "rustc", args, env: vec![] })
    }

    fn run_spec(&self, work_dir: &Path, _memory_limit_kb: u64) -> RunCommandSpec {
        RunCommandSpec {
            program: work_dir.join("main"),
            args: vec![],
            env: vec![],
            max_procs: 64,
            extra_virtual_kb: 131_072,
        }
    }
}
