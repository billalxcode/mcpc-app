use std::path::Path;

use super::{CompileCommandSpec, LanguageDriver, RunCommandSpec};

pub struct GoDriver;

impl LanguageDriver for GoDriver {
    fn code(&self) -> &'static str {
        "go"
    }

    fn source_filename(&self) -> &'static str {
        "main.go"
    }

    fn validate_source(&self, source_code: &str) -> Option<String> {
        let lower = source_code.to_lowercase();
        if lower.contains("//go:embed") || lower.contains("#cgo") {
            return Some("Blocked unsafe Go embed or cgo directive.".into());
        }
        None
    }

    fn compile_spec(&self, work_dir: &Path) -> Option<CompileCommandSpec> {
        let dir = work_dir.to_string_lossy();
        let args = vec!["build".into(), "-o".into(), format!("{dir}/main"), format!("{dir}/main.go")];
        let env = vec![
            ("CGO_ENABLED", "0".into()),
            ("GOPROXY", "off".into()),
            ("GOSUMDB", "off".into()),
            ("GOCACHE", format!("{dir}/.gocache")),
            ("GOPATH", format!("{dir}/.gopath")),
            ("HOME", dir.into_owned()),
        ];
        Some(CompileCommandSpec { program: "go", args, env })
    }

    fn run_spec(&self, work_dir: &Path, memory_limit_kb: u64) -> RunCommandSpec {
        RunCommandSpec {
            program: work_dir.join("main"),
            args: vec![],
            env: vec![("GOMEMLIMIT", format!("{memory_limit_kb}KiB"))],
            max_procs: 64,
            extra_virtual_kb: 2_097_152,
        }
    }
}
