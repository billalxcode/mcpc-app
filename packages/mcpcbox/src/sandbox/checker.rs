use std::fs;
use std::os::unix::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::time::{Duration, Instant};

use tempfile::TempDir;

use crate::languages::cpp::CppDriver;
use crate::sandbox::compiler::prepare_and_compile;
use crate::security::limits::{apply_process_isolation, kill_process_group, SandboxLimits};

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

pub fn run_checker(checker_bin: &Path, stdin_data: &str, expected: &str, actual: &str) -> bool {
    let Ok(dir) = create_checker_run_dir() else {
        return false;
    };
    let paths = [dir.path().join("in.txt"), dir.path().join("exp.txt"), dir.path().join("act.txt")];
    if write_checker_files(&paths, stdin_data, expected, actual).is_err() {
        return false;
    }
    execute_checker_binary(checker_bin, dir.path(), &paths)
}

fn create_checker_run_dir() -> std::io::Result<TempDir> {
    let base = std::env::var("MCPCBOX_RUN_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| std::env::temp_dir());
    TempDir::new_in(base)
}

fn write_checker_files(paths: &[PathBuf; 3], stdin_data: &str, expected: &str, actual: &str) -> std::io::Result<()> {
    fs::write(&paths[0], stdin_data)?;
    fs::write(&paths[1], expected)?;
    fs::write(&paths[2], actual)
}

fn execute_checker_binary(checker_bin: &Path, run_dir: &Path, paths: &[PathBuf; 3]) -> bool {
    let limits = SandboxLimits { cpu_seconds: 5, memory_kb: 262_144, extra_virtual_kb: 131_072, max_procs: 64 };
    let mut cmd = Command::new(checker_bin);
    cmd.args([&paths[0], &paths[1], &paths[2]])
        .current_dir(run_dir)
        .env_clear()
        .env("PATH", "/usr/local/bin:/usr/bin:/bin")
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    unsafe { cmd.pre_exec(move || apply_process_isolation(limits)); }
    let Ok(mut child) = cmd.spawn() else {
        return false;
    };
    wait_checker(&mut child, Duration::from_secs(5))
}

fn wait_checker(child: &mut Child, timeout: Duration) -> bool {
    let start = Instant::now();
    loop {
        if let Ok(Some(status)) = child.try_wait() {
            return status.success();
        }
        if start.elapsed() > timeout {
            kill_process_group(child.id() as libc::pid_t);
            let _ = child.wait();
            return false;
        }
        std::thread::sleep(Duration::from_millis(10));
    }
}
