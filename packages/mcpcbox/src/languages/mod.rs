pub mod c;
pub mod cpp;
pub mod go;
pub mod java;
pub mod pypy;
pub mod python;
pub mod registry;
pub mod rust;

use std::path::{Path, PathBuf};

pub struct CompileCommandSpec {
    pub program: &'static str,
    pub args: Vec<String>,
    pub env: Vec<(&'static str, String)>,
}

pub struct RunCommandSpec {
    pub program: PathBuf,
    pub args: Vec<String>,
    pub env: Vec<(&'static str, String)>,
    pub max_procs: u64,
    pub extra_virtual_kb: u64,
}

pub trait LanguageDriver: Send + Sync {
    fn code(&self) -> &'static str;
    fn source_filename(&self) -> &'static str;
    fn is_compiled(&self) -> bool {
        true
    }
    fn validate_source(&self, _source_code: &str) -> Option<String> {
        None
    }
    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec>;
    fn run_spec(&self, work_dir: &Path, memory_limit_kb: u64) -> RunCommandSpec;
}
