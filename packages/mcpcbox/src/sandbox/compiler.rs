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
}

pub fn prepare_and_compile(
    work_dir: &Path,
    driver: &dyn LanguageDriver,
    source_code: &str,
) -> Result<CompileOutcome, String> {
    let source_path = work_dir.join(driver.source_filename());
    fs::write(&source_path, source_code).map_err(|e| format!("Write source failed: {e}"))?;
    let Some(spec) = driver.compile_spec(work_dir) else {
        return Ok(CompileOutcome { success: true, message: None });
    };
    let child = spawn_compiler(work_dir, spec.program, &spec.args)?;
    wait_compiler(child, Duration::from_secs(15))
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

fn wait_compiler(mut child: Child, timeout: Duration) -> Result<CompileOutcome, String> {
    let start = Instant::now();
    loop {
        if let Some(status) = child.try_wait().map_err(|e| format!("Wait error: {e}"))? {
            return Ok(build_compile_outcome(status.success(), &mut child));
        }
        if start.elapsed() > timeout {
            kill_process_group(child.id() as libc::pid_t);
            let _ = child.wait();
            return Ok(CompileOutcome { success: false, message: Some("Compilation timed out.".into()) });
        }
        std::thread::sleep(Duration::from_millis(20));
    }
}

fn build_compile_outcome(success: bool, child: &mut Child) -> CompileOutcome {
    if success {
        return CompileOutcome { success: true, message: None };
    }
    let mut buf = String::new();
    if let Some(stderr) = child.stderr.take() {
        let _ = stderr.take(8192).read_to_string(&mut buf);
    }
    CompileOutcome { success: false, message: Some(buf) }
}

fn kill_process_group(pid: libc::pid_t) {
    unsafe {
        libc::killpg(pid, libc::SIGKILL);
    }
}
