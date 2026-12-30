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

    fn compile_spec(&self, _work_dir: &Path) -> Option<CompileCommandSpec> {
        None
    }

    fn run_spec(&self, work_dir: &Path) -> RunCommandSpec {
        RunCommandSpec {
            program: PathBuf::from("python3"),
            args: vec![
                "-I".into(),
                work_dir.join("main.py").to_string_lossy().into_owned(),
            ],
            max_procs: 32,
        }
    }
}
