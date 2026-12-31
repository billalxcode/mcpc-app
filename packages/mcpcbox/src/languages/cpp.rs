use std::path::Path;

use super::{CompileCommandSpec, LanguageDriver, RunCommandSpec};

pub struct CppDriver {
    pub code: &'static str,
    pub std_flag: &'static str,
}

pub fn check_c_family_directives(source_code: &str) -> Option<String> {
    for line in source_code.lines() {
        let trimmed = line.trim_start();
        if !trimmed.starts_with('#') {
            continue;
        }
        let body = trimmed.trim_start_matches('#').trim_start();
        if !(body.starts_with("include") || body.starts_with("embed")) {
            continue;
        }
        if body.contains("\"/") || body.contains("</") || body.contains("..") {
            return Some("Blocked unsafe preprocessor file path directive.".into());
        }
    }
    None
}

impl LanguageDriver for CppDriver {
    fn code(&self) -> &'static str {
        self.code
    }

    fn source_filename(&self) -> &'static str {
        "main.cpp"
    }

    fn validate_source(&self, source_code: &str) -> Option<String> {
        check_c_family_directives(source_code)
    }

    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec> {
        let src = work_dir.join("main.cpp").to_string_lossy().into_owned();
        let bin = work_dir.join("main").to_string_lossy().into_owned();
        let args = vec![
            self.std_flag.into(), "-O2".into(), "-Wall".into(),
            "-fmax-errors=5".into(), "-ftemplate-depth=256".into(),
            src, "-o".into(), bin,
        ];
        Some(CompileCommandSpec { program: "g++", args, env: vec![] })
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
