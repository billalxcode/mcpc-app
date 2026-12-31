use std::path::Path;

use super::{CompileCommandSpec, LanguageDriver, RunCommandSpec};

pub struct CDriver;

impl LanguageDriver for CDriver {
    fn code(&self) -> &'static str {
        "c11"
    }

    fn source_filename(&self) -> &'static str {
        "main.c"
    }

    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec> {
        let src = work_dir.join("main.c").to_string_lossy().into_owned();
        let bin = work_dir.join("main").to_string_lossy().into_owned();
        let args = vec![
            "-std=c11".into(), "-O2".into(), "-Wall".into(),
            "-fmax-errors=5".into(), src, "-o".into(), bin,
        ];
        Some(CompileCommandSpec { program: "gcc", args })
    }

    fn run_spec(&self, work_dir: &Path) -> RunCommandSpec {
        RunCommandSpec { program: work_dir.join("main"), args: vec![], max_procs: 64 }
    }
}
