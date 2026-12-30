use std::fs;
use std::io::{Read, Write};
use std::os::unix::process::{CommandExt, ExitStatusExt};
use std::path::Path;
use std::process::{Command, Stdio};
use std::sync::mpsc;
use std::time::{Duration, Instant};

use tempfile::TempDir;

use crate::models::Verdict;

pub struct CompileOutput {
    pub success: bool,
    pub message: Option<String>,
}

pub struct ExecutionOutcome {
    pub verdict: Verdict,
    pub time_ms: Option<u64>,
    pub memory_kb: Option<u64>,
}

pub fn compile_cpp(
    work_dir: &Path,
    language: &str,
    source_code: &str,
) -> Result<CompileOutput, String> {
    let source_path = work_dir.join("main.cpp");
    let binary_path = work_dir.join("main");

    fs::write(&source_path, source_code)
        .map_err(|e| format!("Failed to write source file: {e}"))?;

    let std_flag = match language {
        "cpp17" => "-std=c++17",
        _ => "-std=c++20",
    };

    let mut child = Command::new("g++")
        .args([
            std_flag,
            "-O2",
            "-Wall",
            "-Wextra",
            source_path.to_str().unwrap_or("main.cpp"),
            "-o",
            binary_path.to_str().unwrap_or("main"),
        ])
        .current_dir(work_dir)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| format!("Failed to spawn g++: {e}"))?;

    let timeout = Duration::from_secs(15);
    let start = Instant::now();

    loop {
        match child.try_wait() {
            Ok(Some(status)) => {
                let mut stderr_buf = String::new();
                if let Some(mut stderr) = child.stderr.take() {
                    let _ = stderr.read_to_string(&mut stderr_buf);
                }

                if status.success() {
                    return Ok(CompileOutput {
                        success: true,
                        message: None,
                    });
                }

                let truncated = if stderr_buf.len() > 8192 {
                    format!("{}...(truncated)", &stderr_buf[..8192])
                } else {
                    stderr_buf
                };

                return Ok(CompileOutput {
                    success: false,
                    message: Some(truncated),
                });
            }
            Ok(None) => {
                if start.elapsed() > timeout {
                    let _ = child.kill();
                    let _ = child.wait();
                    return Ok(CompileOutput {
                        success: false,
                        message: Some("Compilation timed out after 15 seconds.".to_string()),
                    });
                }
                std::thread::sleep(Duration::from_millis(25));
            }
            Err(e) => return Err(format!("Compiler wait error: {e}")),
        }
    }
}

pub fn run_binary_sandboxed(
    binary_path: &Path,
    stdin_data: &str,
    expected_output: &str,
    time_limit_ms: u64,
    memory_limit_kb: u64,
) -> ExecutionOutcome {
    let run_dir = match TempDir::new() {
        Ok(dir) => dir,
        Err(_) => {
            return ExecutionOutcome {
                verdict: Verdict::SystemError,
                time_ms: None,
                memory_kb: None,
            };
        }
    };

    let cpu_seconds = ((time_limit_ms + 999) / 1000).saturating_add(1);
    let _memory_bytes = memory_limit_kb.saturating_add(65536).saturating_mul(1024);

    let mut cmd = Command::new(binary_path);
    cmd.current_dir(run_dir.path())
        .env_clear()
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null());

    // Apply OS-level resource limits & process group isolation before exec.
    unsafe {
        cmd.pre_exec(move || {
            libc::setpgid(0, 0);

            let cpu_limit = libc::rlimit {
                rlim_cur: cpu_seconds as libc::rlim_t,
                rlim_max: cpu_seconds as libc::rlim_t,
            };
            libc::setrlimit(libc::RLIMIT_CPU, &cpu_limit);

            let core_limit = libc::rlimit {
                rlim_cur: 0,
                rlim_max: 0,
            };
            libc::setrlimit(libc::RLIMIT_CORE, &core_limit);

            let fsize_limit = libc::rlimit {
                rlim_cur: 16 * 1024 * 1024,
                rlim_max: 16 * 1024 * 1024,
            };
            libc::setrlimit(libc::RLIMIT_FSIZE, &fsize_limit);

            #[cfg(target_os = "linux")]
            {
                let as_limit = libc::rlimit {
                    rlim_cur: _memory_bytes as libc::rlim_t,
                    rlim_max: _memory_bytes as libc::rlim_t,
                };
                libc::setrlimit(libc::RLIMIT_AS, &as_limit);
            }

            Ok(())
        });
    }

    let mut child = match cmd.spawn() {
        Ok(c) => c,
        Err(_) => {
            return ExecutionOutcome {
                verdict: Verdict::SystemError,
                time_ms: None,
                memory_kb: None,
            };
        }
    };

    let pid = child.id() as libc::pid_t;

    if let Some(mut stdin) = child.stdin.take() {
        let input_bytes = stdin_data.as_bytes().to_vec();
        std::thread::spawn(move || {
            let _ = stdin.write_all(&input_bytes);
        });
    }

    let stdout_handle = child.stdout.take();
    let (tx, rx) = mpsc::channel::<Vec<u8>>();
    std::thread::spawn(move || {
        let mut buf = Vec::new();
        if let Some(out) = stdout_handle {
            let _ = out.take(16 * 1024 * 1024).read_to_end(&mut buf);
        }
        let _ = tx.send(buf);
    });

    let wall_limit = Duration::from_millis(time_limit_ms.saturating_add(500));
    let start = Instant::now();
    let mut timed_out = false;
    let mut status: libc::c_int = 0;
    let mut rusage: libc::rusage = unsafe { std::mem::zeroed() };

    loop {
        let res = unsafe { libc::wait4(pid, &mut status, libc::WNOHANG, &mut rusage) };
        if res == pid {
            break;
        }
        if res < 0 {
            return ExecutionOutcome {
                verdict: Verdict::SystemError,
                time_ms: None,
                memory_kb: None,
            };
        }

        if start.elapsed() > wall_limit {
            timed_out = true;
            unsafe {
                libc::killpg(pid, libc::SIGKILL);
                libc::wait4(pid, &mut status, 0, &mut rusage);
            }
            break;
        }

        std::thread::sleep(Duration::from_millis(5));
    }

    let cpu_ms = ((rusage.ru_utime.tv_sec as u64) * 1000
        + (rusage.ru_utime.tv_usec as u64) / 1000)
        + ((rusage.ru_stime.tv_sec as u64) * 1000 + (rusage.ru_stime.tv_usec as u64) / 1000);

    let wall_ms = start.elapsed().as_millis() as u64;
    let measured_time_ms = cpu_ms.max(wall_ms.min(time_limit_ms + 1));

    #[cfg(target_os = "macos")]
    let memory_kb = (rusage.ru_maxrss as u64) / 1024;

    #[cfg(not(target_os = "macos"))]
    let memory_kb = rusage.ru_maxrss as u64;

    if timed_out || cpu_ms > time_limit_ms {
        return ExecutionOutcome {
            verdict: Verdict::TimeLimitExceeded,
            time_ms: Some(time_limit_ms),
            memory_kb: Some(memory_kb),
        };
    }

    let exit_status = std::process::ExitStatus::from_raw(status);
    if exit_status.signal() == Some(libc::SIGXCPU) {
        return ExecutionOutcome {
            verdict: Verdict::TimeLimitExceeded,
            time_ms: Some(time_limit_ms),
            memory_kb: Some(memory_kb),
        };
    }

    if memory_kb > memory_limit_kb {
        return ExecutionOutcome {
            verdict: Verdict::MemoryLimitExceeded,
            time_ms: Some(measured_time_ms),
            memory_kb: Some(memory_kb),
        };
    }

    if !exit_status.success() {
        return ExecutionOutcome {
            verdict: Verdict::RuntimeError,
            time_ms: Some(measured_time_ms),
            memory_kb: Some(memory_kb),
        };
    }

    let stdout_bytes = rx.recv_timeout(Duration::from_millis(200)).unwrap_or_default();
    let actual_output = String::from_utf8_lossy(&stdout_bytes);

    let verdict = if compare_outputs(&actual_output, expected_output) {
        Verdict::Accepted
    } else {
        Verdict::WrongAnswer
    };

    ExecutionOutcome {
        verdict,
        time_ms: Some(measured_time_ms),
        memory_kb: Some(memory_kb),
    }
}

pub fn compare_outputs(actual: &str, expected: &str) -> bool {
    let normalize = |text: &str| -> Vec<String> {
        let mut lines: Vec<String> = text
            .replace("\r\n", "\n")
            .split('\n')
            .map(|line| line.trim_end().to_string())
            .collect();
        while lines.last().is_some_and(|l| l.is_empty()) {
            lines.pop();
        }
        lines
    };

    normalize(actual) == normalize(expected)
}
