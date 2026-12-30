use std::fs;
use std::io::Read;
use std::os::unix::process::CommandExt;
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::time::{Duration, Instant};

use crate::languages::LanguageDriver;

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
    let source_path = work_dir.join(driver.source_filename());
    fs::write(&source_path, source_code).map_err(|e| format!("Write source failed: {e}"))?;
    let Some(spec) = driver.compile_spec(work_dir) else {
        return Ok(CompileOutcome { success: true, message: None, compile_time_ms: Some(0) });
    };
    let start = Instant::now();
    let child = spawn_compiler(work_dir, spec.program, &spec.args)?;
    wait_compiler(child, Duration::from_secs(15), start)
}

fn spawn_compiler(work_dir: &Path, program: &str, args: &[String]) -> Result<Child, String> {
    let mut cmd = Command::new(program);
    cmd.args(args).current_dir(work_dir).stdout(Stdio::piped()).stderr(Stdio::piped());
    unsafe {
        cmd.pre_exec(|| {
            libc::setpgid(0, 0);
            Ok(())
        });
    }
    cmd.spawn().map_err(|e| format!("Failed to spawn compiler: {e}"))
}

fn wait_compiler(mut child: Child, timeout: Duration, start: Instant) -> Result<CompileOutcome, String> {
    loop {
        if let Some(status) = child.try_wait().map_err(|e| format!("Wait error: {e}"))? {
            let elapsed = start.elapsed().as_millis() as u64;
            return Ok(build_compile_outcome(status.success(), &mut child, elapsed));
        }
        if start.elapsed() > timeout {
            kill_process_group(child.id() as libc::pid_t);
            let _ = child.wait();
            return Ok(CompileOutcome { success: false, message: Some("Compilation timed out.".into()), compile_time_ms: Some(start.elapsed().as_millis() as u64) });
        }
        std::thread::sleep(Duration::from_millis(20));
    }
}

fn build_compile_outcome(success: bool, child: &mut Child, elapsed_ms: u64) -> CompileOutcome {
    if success {
        return CompileOutcome { success: true, message: None, compile_time_ms: Some(elapsed_ms) };
    }
    let mut buf = String::new();
    if let Some(stderr) = child.stderr.take() {
        let _ = stderr.take(8192).read_to_string(&mut buf);
    }
    CompileOutcome { success: false, message: Some(buf), compile_time_ms: Some(elapsed_ms) }
}

fn kill_process_group(pid: libc::pid_t) {
    unsafe {
        libc::killpg(pid, libc::SIGKILL);
    }
}
