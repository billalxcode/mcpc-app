use std::path::{Path, PathBuf};

use super::{CompileCommandSpec, LanguageDriver, RunCommandSpec};

pub struct PythonDriver;

impl LanguageDriver for PythonDriver {
    fn code(&self) -> &'static str {
        "python3"
    }

    fn source_filename(&self) -> &'static str {
        "main.py"
    }

    fn is_compiled(&self) -> bool {
        false
    }

    fn compile_spec(&self, _work_dir: &Path) -> Option<CompileCommandSpec> {
        None
    }

    fn run_spec(&self, work_dir: &Path, _memory_limit_kb: u64) -> RunCommandSpec {
        RunCommandSpec {
            program: PathBuf::from("python3"),
            args: vec!["-I".into(), work_dir.join("main.py").to_string_lossy().into_owned()],
            env: vec![],
            max_procs: 64,
            extra_virtual_kb: 131_072,
        }
    }
}
