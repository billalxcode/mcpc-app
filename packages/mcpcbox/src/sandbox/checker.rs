use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

use tempfile::TempDir;

use crate::languages::cpp::CppDriver;
use crate::sandbox::compiler::prepare_and_compile;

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
    let Ok(dir) = TempDir::new() else {
        return false;
    };
    let paths = [dir.path().join("in.txt"), dir.path().join("exp.txt"), dir.path().join("act.txt")];
    if write_checker_files(&paths, stdin_data, expected, actual).is_err() {
        return false;
    }
    execute_checker_binary(checker_bin, &paths)
}

fn write_checker_files(paths: &[PathBuf; 3], stdin_data: &str, expected: &str, actual: &str) -> std::io::Result<()> {
    fs::write(&paths[0], stdin_data)?;
    fs::write(&paths[1], expected)?;
    fs::write(&paths[2], actual)
}

fn execute_checker_binary(checker_bin: &Path, paths: &[PathBuf; 3]) -> bool {
    let Ok(mut child) = Command::new(checker_bin)
        .args([&paths[0], &paths[1], &paths[2]])
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
    else {
        return false;
    };
    wait_checker(&mut child, Duration::from_secs(5))
}

fn wait_checker(child: &mut std::process::Child, timeout: Duration) -> bool {
    let start = Instant::now();
    loop {
        if let Ok(Some(status)) = child.try_wait() {
            return status.success();
        }
        if start.elapsed() > timeout {
            let _ = child.kill();
            let _ = child.wait();
            return false;
        }
        std::thread::sleep(Duration::from_millis(10));
    }
}
