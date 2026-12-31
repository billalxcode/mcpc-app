use std::path::{Path, PathBuf};

use super::{CompileCommandSpec, LanguageDriver, RunCommandSpec};

pub struct JavaDriver;

impl LanguageDriver for JavaDriver {
    fn code(&self) -> &'static str {
        "java"
    }

    fn source_filename(&self) -> &'static str {
        "Main.java"
    }

    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec> {
        let dir = work_dir.to_string_lossy().into_owned();
        let src = format!("{dir}/Main.java");
        let args = vec!["-encoding".into(), "UTF-8".into(), "-d".into(), dir, src];
        Some(CompileCommandSpec { program: "javac", args, env: vec![] })
    }

    fn run_spec(&self, work_dir: &Path, memory_limit_kb: u64) -> RunCommandSpec {
        let heap_mb = (memory_limit_kb / 1024).max(32);
        let cp = work_dir.to_string_lossy().into_owned();
        let args = vec![
            "-XX:+UseSerialGC".into(),
            "-XX:-UsePerfData".into(),
            "-XX:ReservedCodeCacheSize=32m".into(),
            "-XX:MaxMetaspaceSize=64m".into(),
            "-Xms16m".into(),
            format!("-Xmx{heap_mb}m"),
            "-cp".into(),
            cp,
            "Main".into(),
        ];
        RunCommandSpec {
            program: PathBuf::from("java"),
            args,
            env: vec![],
            max_procs: 64,
            extra_virtual_kb: 2_097_152,
        }
    }
}
