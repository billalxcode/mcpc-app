use std::io::{Read, Write};
use std::os::unix::process::{CommandExt, ExitStatusExt};
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::sync::mpsc::{self, Receiver};
use std::time::{Duration, Instant};

use tempfile::TempDir;

use crate::domain::models::{TestCaseResult, Verdict};
use crate::languages::RunCommandSpec;
use crate::sandbox::checker::run_checker;
use crate::sandbox::comparator::compare_outputs;
use crate::security::limits::{apply_process_isolation, SandboxLimits};

pub fn execute_test_case(
    spec: &RunCommandSpec,
    checker_bin: Option<&Path>,
    stdin_data: &str,
    expected_output: &str,
    time_limit_ms: u64,
    memory_limit_kb: u64,
) -> TestCaseResult {
    let Ok(run_dir) = create_run_dir() else {
        return system_error();
    };
    let limits = build_limits(time_limit_ms, memory_limit_kb, spec.max_procs);
    let Ok(mut child) = spawn_sandboxed(spec, run_dir.path(), limits) else {
        return system_error();
    };
    feed_stdin(&mut child, stdin_data);
    let rx = capture_stdout(&mut child);
    await_and_classify(child.id() as libc::pid_t, rx, checker_bin, stdin_data, expected_output, time_limit_ms, memory_limit_kb)
}

fn create_run_dir() -> std::io::Result<TempDir> {
    let base = std::env::var("MCPCBOX_RUN_DIR")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|_| std::env::temp_dir());
    TempDir::new_in(base)
}

fn build_limits(time_limit_ms: u64, memory_limit_kb: u64, max_procs: u64) -> SandboxLimits {
    SandboxLimits {
        cpu_seconds: ((time_limit_ms + 999) / 1000).saturating_add(1),
        memory_kb: memory_limit_kb,
        max_procs,
    }
}

fn spawn_sandboxed(spec: &RunCommandSpec, dir: &Path, limits: SandboxLimits) -> std::io::Result<Child> {
    let mut cmd = Command::new(&spec.program);
    cmd.args(&spec.args)
        .current_dir(dir)
        .env_clear()
        .env("PATH", "/usr/local/bin:/usr/bin:/bin")
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null());
    unsafe {
        cmd.pre_exec(move || apply_process_isolation(limits));
    }
    cmd.spawn()
}

fn feed_stdin(child: &mut Child, stdin_data: &str) {
    let Some(mut stdin) = child.stdin.take() else {
        return;
    };
    let bytes = stdin_data.as_bytes().to_vec();
    std::thread::spawn(move || {
        let _ = stdin.write_all(&bytes);
    });
}

fn capture_stdout(child: &mut Child) -> Receiver<Vec<u8>> {
    let (tx, rx) = mpsc::channel();
    let stdout = child.stdout.take();
    std::thread::spawn(move || {
        let mut buf = Vec::new();
        if let Some(out) = stdout {
            let _ = out.take(16 * 1024 * 1024).read_to_end(&mut buf);
        }
        let _ = tx.send(buf);
    });
    rx
}

#[allow(clippy::too_many_arguments)]
fn await_and_classify(
    pid: libc::pid_t,
    rx: Receiver<Vec<u8>>,
    checker_bin: Option<&Path>,
    stdin_data: &str,
    expected_output: &str,
    time_limit_ms: u64,
    memory_limit_kb: u64,
) -> TestCaseResult {
    let wall_limit = Duration::from_millis(time_limit_ms.saturating_add(500));
    let Ok((status, rusage, timed_out, wall_ms)) = wait_with_watchdog(pid, wall_limit) else {
        return system_error();
    };
    let cpu_ms = extract_cpu_ms(&rusage);
    let memory_kb = extract_memory_kb(&rusage);
    let time_ms = cpu_ms.max(wall_ms.min(time_limit_ms + 1));
    classify_outcome(status, timed_out, cpu_ms, wall_ms, time_ms, memory_kb, time_limit_ms, memory_limit_kb, rx, checker_bin, stdin_data, expected_output)
}

fn wait_with_watchdog(
    pid: libc::pid_t,
    wall_limit: Duration,
) -> Result<(libc::c_int, libc::rusage, bool, u64), ()> {
    let start = Instant::now();
    let mut status: libc::c_int = 0;
    let mut rusage: libc::rusage = unsafe { std::mem::zeroed() };
    loop {
        let res = unsafe { libc::wait4(pid, &mut status, libc::WNOHANG, &mut rusage) };
        if res == pid {
            return Ok((status, rusage, false, start.elapsed().as_millis() as u64));
        }
        if res < 0 {
            return Err(());
        }
        if start.elapsed() > wall_limit {
            unsafe {
                libc::killpg(pid, libc::SIGKILL);
                libc::wait4(pid, &mut status, 0, &mut rusage);
            }
            return Ok((status, rusage, true, start.elapsed().as_millis() as u64));
        }
        std::thread::sleep(Duration::from_millis(5));
    }
}

#[allow(clippy::too_many_arguments)]
fn classify_outcome(
    status: libc::c_int,
    timed_out: bool,
    cpu_ms: u64,
    wall_ms: u64,
    time_ms: u64,
    memory_kb: u64,
    time_limit_ms: u64,
    memory_limit_kb: u64,
    rx: Receiver<Vec<u8>>,
    checker_bin: Option<&Path>,
    stdin_data: &str,
    expected: &str,
) -> TestCaseResult {
    let exit_status = std::process::ExitStatus::from_raw(status);
    if timed_out || cpu_ms > time_limit_ms || exit_status.signal() == Some(libc::SIGXCPU) {
        return make_result(Verdict::TimeLimitExceeded, time_limit_ms, cpu_ms, wall_ms, memory_kb);
    }
    if memory_kb > memory_limit_kb {
        return make_result(Verdict::MemoryLimitExceeded, time_ms, cpu_ms, wall_ms, memory_kb);
    }
    if !exit_status.success() {
        return make_result(Verdict::RuntimeError, time_ms, cpu_ms, wall_ms, memory_kb);
    }
    let bytes = rx.recv_timeout(Duration::from_millis(200)).unwrap_or_default();
    let actual = String::from_utf8_lossy(&bytes);
    let passed = match checker_bin {
        Some(bin) => run_checker(bin, stdin_data, expected, &actual),
        None => compare_outputs(&actual, expected),
    };
    let verdict = if passed { Verdict::Accepted } else { Verdict::WrongAnswer };
    make_result(verdict, time_ms, cpu_ms, wall_ms, memory_kb)
}

fn make_result(verdict: Verdict, time_ms: u64, cpu_ms: u64, wall_ms: u64, memory_kb: u64) -> TestCaseResult {
    TestCaseResult {
        verdict,
        time_ms: Some(time_ms),
        cpu_time_ms: Some(cpu_ms),
        wall_time_ms: Some(wall_ms),
        memory_kb: Some(memory_kb),
    }
}

fn extract_cpu_ms(rusage: &libc::rusage) -> u64 {
    let user = (rusage.ru_utime.tv_sec as u64) * 1000 + (rusage.ru_utime.tv_usec as u64) / 1000;
    let sys = (rusage.ru_stime.tv_sec as u64) * 1000 + (rusage.ru_stime.tv_usec as u64) / 1000;
    user + sys
}

#[cfg(target_os = "macos")]
fn extract_memory_kb(rusage: &libc::rusage) -> u64 {
    (rusage.ru_maxrss as u64) / 1024
}

#[cfg(not(target_os = "macos"))]
fn extract_memory_kb(rusage: &libc::rusage) -> u64 {
    rusage.ru_maxrss as u64
}

fn system_error() -> TestCaseResult {
    TestCaseResult {
        verdict: Verdict::SystemError,
        time_ms: None,
        cpu_time_ms: None,
        wall_time_ms: None,
        memory_kb: None,
    }
}
