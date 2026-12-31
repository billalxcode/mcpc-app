use std::fs;
use std::io::Read;
use std::os::unix::fs::PermissionsExt;
use std::os::unix::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::time::{Duration, Instant};

use tempfile::TempDir;

use crate::languages::cpp::CppDriver;
use crate::sandbox::compiler::prepare_and_compile;
use crate::security::limits::{apply_process_isolation, kill_process_group, SandboxLimits};

const TESTLIB_PARTIAL_EXIT: i32 = 7;

pub struct CheckerOutcome {
    pub passed: bool,
    pub score_ratio: Option<f64>,
}

pub fn compile_checker(work_dir: &Path, checker_code: &str) -> Result<PathBuf, String> {
    let checker_dir = work_dir.join("checker");
    fs::create_dir_all(&checker_dir).map_err(|e| format!("Checker dir error: {e}"))?;
    let driver = CppDriver { code: "cpp20", std_flag: "-std=c++20" };
    let outcome = prepare_and_compile(&checker_dir, &driver, checker_code)?;
    if !outcome.success {
        return Err(format!("Checker compile failed: {}", outcome.message.unwrap_or_default()));
    }
    Ok(checker_dir.join("main"))
}

pub fn run_checker(checker_bin: &Path, stdin_data: &str, expected: &str, actual: &str) -> CheckerOutcome {
    let Ok(dir) = create_checker_run_dir() else {
        return CheckerOutcome { passed: false, score_ratio: None };
    };
    let paths = [dir.path().join("in.txt"), dir.path().join("exp.txt"), dir.path().join("act.txt")];
    if write_checker_files(&paths, stdin_data, expected, actual).is_err() {
        return CheckerOutcome { passed: false, score_ratio: None };
    }
    execute_checker_binary(checker_bin, dir.path(), &paths)
}

fn create_checker_run_dir() -> std::io::Result<TempDir> {
    let base = std::env::var("MCPCBOX_RUN_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| std::env::temp_dir());
    let dir = TempDir::new_in(base)?;
    fs::set_permissions(dir.path(), fs::Permissions::from_mode(0o700))?;
    Ok(dir)
}

fn write_checker_files(paths: &[PathBuf; 3], stdin_data: &str, expected: &str, actual: &str) -> std::io::Result<()> {
    fs::write(&paths[0], stdin_data)?;
    fs::write(&paths[1], expected)?;
    fs::write(&paths[2], actual)
}

fn execute_checker_binary(checker_bin: &Path, run_dir: &Path, paths: &[PathBuf; 3]) -> CheckerOutcome {
    let limits = SandboxLimits { cpu_seconds: 5, memory_kb: 262_144, extra_virtual_kb: 131_072, max_procs: 64 };
    let mut cmd = Command::new(checker_bin);
    cmd.args([&paths[0], &paths[1], &paths[2]])
        .current_dir(run_dir)
        .env_clear()
        .env("PATH", "/usr/local/bin:/usr/bin:/bin")
        .stdout(Stdio::null())
        .stderr(Stdio::piped());
    unsafe { cmd.pre_exec(move || apply_process_isolation(limits)); }
    let Ok(mut child) = cmd.spawn() else {
        return CheckerOutcome { passed: false, score_ratio: None };
    };
    wait_checker(&mut child, Duration::from_secs(5))
}

fn wait_checker(child: &mut Child, timeout: Duration) -> CheckerOutcome {
    let start = Instant::now();
    loop {
        if let Ok(Some(status)) = child.try_wait() {
            return interpret_checker_status(status.code(), read_checker_stderr(child));
        }
        if start.elapsed() > timeout {
            kill_process_group(child.id() as libc::pid_t);
            let _ = child.wait();
            return CheckerOutcome { passed: false, score_ratio: Some(0.0) };
        }
        std::thread::sleep(Duration::from_millis(10));
    }
}

fn read_checker_stderr(child: &mut Child) -> String {
    let mut buf = Vec::new();
    if let Some(stderr) = child.stderr.take() {
        let _ = stderr.take(4096).read_to_end(&mut buf);
    }
    String::from_utf8_lossy(&buf).into_owned()
}

fn interpret_checker_status(code: Option<i32>, stderr: String) -> CheckerOutcome {
    if code == Some(0) {
        return CheckerOutcome { passed: true, score_ratio: Some(1.0) };
    }
    if code == Some(TESTLIB_PARTIAL_EXIT) {
        let ratio = parse_testlib_points(&stderr).unwrap_or(0.0).clamp(0.0, 1.0);
        return CheckerOutcome { passed: ratio > 0.0, score_ratio: Some(ratio) };
    }
    CheckerOutcome { passed: false, score_ratio: Some(0.0) }
}

fn parse_testlib_points(stderr: &str) -> Option<f64> {
    let lower = stderr.to_ascii_lowercase();
    let idx = lower.find("points")?;
    lower[idx + 6..].split_whitespace().next()?.parse::<f64>().ok()
}
