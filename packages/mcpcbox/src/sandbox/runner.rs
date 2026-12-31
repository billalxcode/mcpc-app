use std::fs;
use std::io::{Read, Write};
use std::os::unix::fs::PermissionsExt;
use std::os::unix::process::{CommandExt, ExitStatusExt};
use std::path::Path;
use std::process::{Child, Command, ExitStatus, Stdio};
use std::sync::mpsc::{self, Receiver};
use std::time::{Duration, Instant};

use tempfile::TempDir;

use crate::domain::models::{TestCaseResult, Verdict};
use crate::languages::RunCommandSpec;
use crate::sandbox::checker::run_checker;
use crate::sandbox::comparator::compare_outputs;
use crate::security::limits::{apply_process_isolation, kill_process_group, SandboxLimits};

const MAX_EVAL_STDOUT_BYTES: usize = 16 * 1024 * 1024;
const MAX_SAMPLE_STDOUT_BYTES: usize = 64 * 1024;

pub struct CustomRunOutcome {
    pub verdict: Verdict,
    pub stdout: String,
    pub time_ms: Option<u64>,
    pub cpu_time_ms: Option<u64>,
    pub wall_time_ms: Option<u64>,
    pub memory_kb: Option<u64>,
}

struct StdoutCapture {
    bytes: Vec<u8>,
    truncated: bool,
}

pub fn execute_test_case(
    spec: &RunCommandSpec,
    checker_bin: Option<&Path>,
    stdin_data: &str,
    expected_output: &str,
    time_limit_ms: u64,
    memory_limit_kb: u64,
) -> TestCaseResult {
    let outcome = run_sandboxed_once(spec, stdin_data, time_limit_ms, memory_limit_kb, MAX_EVAL_STDOUT_BYTES);
    let (verdict, score_ratio) = evaluate_verdict(&outcome, checker_bin, stdin_data, expected_output);
    TestCaseResult {
        verdict,
        time_ms: outcome.time_ms,
        cpu_time_ms: outcome.cpu_time_ms,
        wall_time_ms: outcome.wall_time_ms,
        memory_kb: outcome.memory_kb,
        score_ratio,
    }
}

pub fn execute_custom_run(
    spec: &RunCommandSpec,
    stdin_data: &str,
    time_limit_ms: u64,
    memory_limit_kb: u64,
) -> CustomRunOutcome {
    run_sandboxed_once(spec, stdin_data, time_limit_ms, memory_limit_kb, MAX_SAMPLE_STDOUT_BYTES)
}

fn evaluate_verdict(
    outcome: &CustomRunOutcome,
    checker_bin: Option<&Path>,
    stdin_data: &str,
    expected: &str,
) -> (Verdict, Option<f64>) {
    if outcome.verdict != Verdict::Accepted {
        return (outcome.verdict, Some(0.0));
    }
    match checker_bin {
        Some(bin) => {
            let chk = run_checker(bin, stdin_data, expected, &outcome.stdout);
            (if chk.passed { Verdict::Accepted } else { Verdict::WrongAnswer }, chk.score_ratio)
        }
        None => {
            let passed = compare_outputs(&outcome.stdout, expected);
            (if passed { Verdict::Accepted } else { Verdict::WrongAnswer }, Some(if passed { 1.0 } else { 0.0 }))
        }
    }
}

fn run_sandboxed_once(
    spec: &RunCommandSpec,
    stdin_data: &str,
    time_limit_ms: u64,
    memory_limit_kb: u64,
    max_stdout_bytes: usize,
) -> CustomRunOutcome {
    let Ok(run_dir) = create_run_dir() else {
        return system_error();
    };
    let limits = build_limits(time_limit_ms, memory_limit_kb, spec);
    let Ok(mut child) = spawn_sandboxed(spec, run_dir.path(), limits) else {
        return system_error();
    };
    feed_stdin(&mut child, stdin_data);
    let rx = capture_stdout(&mut child, max_stdout_bytes);
    await_and_measure(child.id() as libc::pid_t, rx, time_limit_ms, memory_limit_kb)
}

fn create_run_dir() -> std::io::Result<TempDir> {
    let base = std::env::var("MCPCBOX_RUN_DIR")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|_| std::env::temp_dir());
    let dir = TempDir::new_in(base)?;
    fs::set_permissions(dir.path(), fs::Permissions::from_mode(0o700))?;
    Ok(dir)
}

fn build_limits(time_limit_ms: u64, memory_limit_kb: u64, spec: &RunCommandSpec) -> SandboxLimits {
    SandboxLimits {
        cpu_seconds: ((time_limit_ms + 999) / 1000).saturating_add(1),
        memory_kb: memory_limit_kb,
        extra_virtual_kb: spec.extra_virtual_kb,
        max_procs: spec.max_procs,
    }
}

fn spawn_sandboxed(spec: &RunCommandSpec, dir: &Path, limits: SandboxLimits) -> std::io::Result<Child> {
    let mut cmd = Command::new(&spec.program);
    cmd.args(&spec.args)
        .current_dir(dir)
        .env_clear()
        .env("PATH", "/usr/local/bin:/usr/bin:/bin")
        .envs(spec.env.iter().map(|(k, v)| (*k, v.as_str())))
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null());
    unsafe { cmd.pre_exec(move || apply_process_isolation(limits)); }
    cmd.spawn()
}

fn feed_stdin(child: &mut Child, stdin_data: &str) {
    let Some(mut stdin) = child.stdin.take() else {
        return;
    };
    let bytes = stdin_data.as_bytes().to_vec();
    std::thread::spawn(move || { let _ = stdin.write_all(&bytes); });
}

fn capture_stdout(child: &mut Child, max_bytes: usize) -> Receiver<StdoutCapture> {
    let (tx, rx) = mpsc::channel();
    let stdout = child.stdout.take();
    std::thread::spawn(move || {
        let mut buf = Vec::new();
        if let Some(out) = stdout {
            let _ = out.take((max_bytes + 1) as u64).read_to_end(&mut buf);
        }
        let truncated = buf.len() > max_bytes;
        buf.truncate(max_bytes);
        let _ = tx.send(StdoutCapture { bytes: buf, truncated });
    });
    rx
}

fn await_and_measure(
    pid: libc::pid_t,
    rx: Receiver<StdoutCapture>,
    time_limit_ms: u64,
    memory_limit_kb: u64,
) -> CustomRunOutcome {
    let wall_limit = Duration::from_millis(time_limit_ms.saturating_add(500));
    let Ok((status, rusage, timed_out, wall_ms, peak_hwm_kb)) = wait_with_watchdog(pid, wall_limit) else {
        return system_error();
    };
    let cpu_ms = extract_cpu_ms(&rusage);
    let memory_kb = extract_memory_kb(&rusage).max(peak_hwm_kb);
    let time_ms = cpu_ms.max(wall_ms.min(time_limit_ms + 1));
    let cap = rx.recv_timeout(Duration::from_millis(200)).unwrap_or(StdoutCapture { bytes: vec![], truncated: false });
    let verdict = resolve_verdict(ExitStatus::from_raw(status), timed_out, cap.truncated, cpu_ms, memory_kb, time_limit_ms, memory_limit_kb);
    let reported_time = if verdict == Verdict::TimeLimitExceeded { time_limit_ms } else { time_ms };
    CustomRunOutcome { verdict, stdout: String::from_utf8_lossy(&cap.bytes).into_owned(), time_ms: Some(reported_time), cpu_time_ms: Some(cpu_ms), wall_time_ms: Some(wall_ms), memory_kb: Some(memory_kb) }
}

fn wait_with_watchdog(pid: libc::pid_t, wall_limit: Duration) -> Result<(libc::c_int, libc::rusage, bool, u64, u64), ()> {
    let start = Instant::now();
    let mut status: libc::c_int = 0;
    let mut rusage: libc::rusage = unsafe { std::mem::zeroed() };
    let mut peak_hwm_kb: u64 = 0;
    loop {
        peak_hwm_kb = peak_hwm_kb.max(read_proc_vmhwm_kb(pid));
        let res = unsafe { libc::wait4(pid, &mut status, libc::WNOHANG, &mut rusage) };
        if res == pid {
            return Ok((status, rusage, false, start.elapsed().as_millis() as u64, peak_hwm_kb));
        }
        if res < 0 {
            return Err(());
        }
        if start.elapsed() > wall_limit {
            kill_process_group(pid);
            unsafe { libc::wait4(pid, &mut status, 0, &mut rusage); }
            return Ok((status, rusage, true, start.elapsed().as_millis() as u64, peak_hwm_kb));
        }
        std::thread::sleep(Duration::from_millis(2));
    }
}

#[cfg(target_os = "linux")]
fn read_proc_vmhwm_kb(pid: libc::pid_t) -> u64 {
    let Ok(content) = fs::read_to_string(format!("/proc/{pid}/status")) else {
        return 0;
    };
    for line in content.lines() {
        if let Some(rest) = line.strip_prefix("VmHWM:") {
            return rest.split_whitespace().next().and_then(|v| v.parse::<u64>().ok()).unwrap_or(0);
        }
    }
    0
}

#[cfg(not(target_os = "linux"))]
fn read_proc_vmhwm_kb(_pid: libc::pid_t) -> u64 {
    0
}

fn resolve_verdict(
    exit_status: ExitStatus,
    timed_out: bool,
    truncated: bool,
    cpu_ms: u64,
    memory_kb: u64,
    time_limit_ms: u64,
    memory_limit_kb: u64,
) -> Verdict {
    if timed_out || cpu_ms > time_limit_ms || exit_status.signal() == Some(libc::SIGXCPU) {
        return Verdict::TimeLimitExceeded;
    }
    let sig = exit_status.signal();
    let near_limit = memory_kb >= memory_limit_kb.saturating_mul(9) / 10;
    if memory_kb > memory_limit_kb || (near_limit && (sig == Some(libc::SIGABRT) || sig == Some(libc::SIGSEGV))) {
        return Verdict::MemoryLimitExceeded;
    }
    if truncated || sig == Some(libc::SIGXFSZ) {
        return Verdict::OutputLimitExceeded;
    }
    if !exit_status.success() {
        return Verdict::RuntimeError;
    }
    Verdict::Accepted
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

fn system_error() -> CustomRunOutcome {
    CustomRunOutcome { verdict: Verdict::SystemError, stdout: String::new(), time_ms: None, cpu_time_ms: None, wall_time_ms: None, memory_kb: None }
}
