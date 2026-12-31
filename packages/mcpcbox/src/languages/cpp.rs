use std::path::Path;

use super::{CompileCommandSpec, LanguageDriver, RunCommandSpec};

pub struct CppDriver {
    pub code: &'static str,
    pub std_flag: &'static str,
}

impl LanguageDriver for CppDriver {
    fn code(&self) -> &'static str {
        self.code
    }

    fn source_filename(&self) -> &'static str {
        "main.cpp"
    }

    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec> {
        let src = work_dir.join("main.cpp").to_string_lossy().into_owned();
        let bin = work_dir.join("main").to_string_lossy().into_owned();
        let args = vec![
            self.std_flag.into(), "-O2".into(), "-Wall".into(),
            "-fmax-errors=5".into(), "-ftemplate-depth=256".into(),
            src, "-o".into(), bin,
        ];
        Some(CompileCommandSpec { program: "g++", args })
    }

    fn run_spec(&self, work_dir: &Path) -> RunCommandSpec {
        RunCommandSpec { program: work_dir.join("main"), args: vec![], max_procs: 64 }
    }
}
