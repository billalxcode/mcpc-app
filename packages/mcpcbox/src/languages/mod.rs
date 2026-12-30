pub mod c;
pub mod cpp;
pub mod python;
pub mod registry;

use std::path::{Path, PathBuf};

pub struct CompileCommandSpec {
    pub program: &'static str,
    pub args: Vec<String>,
}

pub struct RunCommandSpec {
    pub program: PathBuf,
    pub args: Vec<String>,
    pub max_procs: u64,
}

pub trait LanguageDriver: Send + Sync {
    fn code(&self) -> &'static str;
    fn source_filename(&self) -> &'static str;
    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec>;
    fn run_spec(&self, work_dir: &Path) -> RunCommandSpec;
}
