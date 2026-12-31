use std::fs;
use std::io::Read;
use std::os::unix::process::CommandExt;
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::thread::JoinHandle;
use std::time::{Duration, Instant};

use crate::languages::LanguageDriver;
use crate::security::limits::{apply_compiler_isolation, kill_process_group};

const MAX_COMPILER_OUTPUT_BYTES: u64 = 65_536;

pub struct CompileOutcome {
    pub success: bool,
    pub message: Option<String>,
    pub compile_time_ms: Option<u64>,
}

pub fn prepare_and_compile(
    work_dir: &Path,
    driver: &dyn LanguageDriver,
    source_code: &str,
) -> Result<CompileOutcome, String> {
    if let Some(reason) = detect_unsafe_directive(source_code) {
        return Ok(CompileOutcome { success: false, message: Some(reason), compile_time_ms: Some(0) });
    }
    let source_path = work_dir.join(driver.source_filename());
    fs::write(&source_path, source_code).map_err(|e| format!("Write source failed: {e}"))?;
    let Some(spec) = driver.compile_spec(work_dir) else {
        return Ok(CompileOutcome { success: true, message: None, compile_time_ms: Some(0) });
    };
    let start = Instant::now();
    let mut child = spawn_compiler(work_dir, spec.program, &spec.args)?;
    let outcome = wait_compiler(&mut child, Duration::from_secs(15), start)?;
    let _ = fs::remove_file(&source_path);
    Ok(outcome)
}

pub fn detect_unsafe_directive(source_code: &str) -> Option<String> {
    for line in source_code.lines() {
        let trimmed = line.trim_start();
        if !trimmed.starts_with('#') {
            continue;
        }
        let body = trimmed.trim_start_matches('#').trim_start();
        if !(body.starts_with("include") || body.starts_with("embed")) {
            continue;
        }
        if body.contains("\"/") || body.contains("</") || body.contains("..") {
            return Some("Blocked unsafe preprocessor file path directive.".into());
        }
    }
    None
}

fn spawn_compiler(work_dir: &Path, program: &str, args: &[String]) -> Result<Child, String> {
    let mut cmd = Command::new(program);
    cmd.args(args)
        .current_dir(work_dir)
        .env_clear()
        .env("PATH", "/usr/local/bin:/usr/bin:/bin")
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    unsafe { cmd.pre_exec(apply_compiler_isolation); }
    cmd.spawn().map_err(|e| format!("Failed to spawn compiler: {e}"))
}

fn drain_pipe(pipe: Option<impl Read + Send + 'static>) -> JoinHandle<String> {
    std::thread::spawn(move || {
        let mut buf = String::new();
        if let Some(mut reader) = pipe {
            let mut limited = reader.by_ref().take(MAX_COMPILER_OUTPUT_BYTES);
            let _ = limited.read_to_string(&mut buf);
            let _ = std::io::copy(&mut reader, &mut std::io::sink());
        }
        buf
    })
}

fn wait_compiler(child: &mut Child, timeout: Duration, start: Instant) -> Result<CompileOutcome, String> {
    let stdout_handle = drain_pipe(child.stdout.take());
    let stderr_handle = drain_pipe(child.stderr.take());
    let Some(success) = poll_until_done(child, timeout, start)? else {
        return Ok(CompileOutcome { success: false, message: Some("Compilation timed out.".into()), compile_time_ms: Some(start.elapsed().as_millis() as u64) });
    };
    let _ = stdout_handle.join();
    let stderr = stderr_handle.join().unwrap_or_default();
    let elapsed = start.elapsed().as_millis() as u64;
    Ok(CompileOutcome { success, message: (!success).then_some(stderr), compile_time_ms: Some(elapsed) })
}

fn poll_until_done(child: &mut Child, timeout: Duration, start: Instant) -> Result<Option<bool>, String> {
    loop {
        if let Some(status) = child.try_wait().map_err(|e| format!("Wait error: {e}"))? {
            return Ok(Some(status.success()));
        }
        if start.elapsed() > timeout {
            kill_process_group(child.id() as libc::pid_t);
            let _ = child.wait();
            return Ok(None);
        }
        std::thread::sleep(Duration::from_millis(15));
    }
}
