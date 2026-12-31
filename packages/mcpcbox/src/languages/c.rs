use std::path::Path;

use super::cpp::check_c_family_directives;
use super::{CompileCommandSpec, LanguageDriver, RunCommandSpec};

pub struct CDriver;

impl LanguageDriver for CDriver {
    fn code(&self) -> &'static str {
        "c11"
    }

    fn source_filename(&self) -> &'static str {
        "main.c"
    }

    fn validate_source(&self, source_code: &str) -> Option<String> {
        check_c_family_directives(source_code)
    }

    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec> {
        let src = work_dir.join("main.c").to_string_lossy().into_owned();
        let bin = work_dir.join("main").to_string_lossy().into_owned();
        let args = vec![
            "-std=c11".into(), "-O2".into(), "-Wall".into(),
            "-fmax-errors=5".into(), src, "-o".into(), bin,
        ];
        Some(CompileCommandSpec { program: "gcc", args, env: vec![] })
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
