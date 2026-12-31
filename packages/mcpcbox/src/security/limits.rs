use std::io;

#[cfg(target_os = "linux")]
use crate::security::seccomp::apply_sandbox_seccomp;

#[derive(Clone, Copy)]
#[allow(dead_code)]
pub struct SandboxLimits {
    pub cpu_seconds: u64,
    pub memory_kb: u64,
    pub extra_virtual_kb: u64,
    pub max_procs: u64,
}

pub fn apply_process_isolation(limits: SandboxLimits) -> io::Result<()> {
    enter_own_process_group()?;
    apply_rlimit(libc::RLIMIT_CPU, limits.cpu_seconds)?;
    apply_rlimit(libc::RLIMIT_CORE, 0)?;
    apply_rlimit(libc::RLIMIT_FSIZE, 16 * 1024 * 1024)?;
    apply_rlimit(libc::RLIMIT_NOFILE, 64)?;
    apply_linux_limits(limits)
}

pub fn apply_compiler_isolation() -> io::Result<()> {
    enter_own_process_group()?;
    apply_rlimit(libc::RLIMIT_CPU, 20)?;
    apply_rlimit(libc::RLIMIT_CORE, 0)?;
    apply_rlimit(libc::RLIMIT_FSIZE, 64 * 1024 * 1024)?;
    apply_rlimit(libc::RLIMIT_NOFILE, 128)?;
    apply_linux_compiler_limits()
}

pub fn kill_process_group(pid: libc::pid_t) {
    unsafe {
        libc::killpg(pid, libc::SIGKILL);
    }
}

pub fn disable_dumpable() {
    #[cfg(target_os = "linux")]
    unsafe {
        libc::prctl(libc::PR_SET_DUMPABLE, 0, 0, 0, 0);
    }
}

fn enter_own_process_group() -> io::Result<()> {
    unsafe {
        if libc::setpgid(0, 0) != 0 {
            return Err(io::Error::last_os_error());
        }
    }
    Ok(())
}

#[cfg(target_env = "gnu")]
type RlimitResource = libc::__rlimit_resource_t;

#[cfg(not(target_env = "gnu"))]
type RlimitResource = libc::c_int;

fn apply_rlimit(resource: RlimitResource, value: u64) -> io::Result<()> {
    let limit = libc::rlimit { rlim_cur: value as libc::rlim_t, rlim_max: value as libc::rlim_t };
    let rc = unsafe { libc::setrlimit(resource, &limit) };
    if rc != 0 {
        return Err(io::Error::last_os_error());
    }
    Ok(())
}

#[cfg(target_os = "linux")]
fn apply_linux_limits(limits: SandboxLimits) -> io::Result<()> {
    let as_bytes = limits.memory_kb.saturating_add(limits.extra_virtual_kb).saturating_mul(1024);
    let stack_bytes = limits.memory_kb.saturating_mul(1024).min(as_bytes);
    apply_rlimit(libc::RLIMIT_STACK, stack_bytes)?;
    apply_rlimit(libc::RLIMIT_AS, as_bytes)?;
    apply_rlimit(libc::RLIMIT_NPROC, limits.max_procs)?;
    disable_dumpable();
    unsafe { libc::prctl(libc::PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0); }
    apply_sandbox_seccomp()
}

#[cfg(not(target_os = "linux"))]
fn apply_linux_limits(_limits: SandboxLimits) -> io::Result<()> {
    Ok(())
}

#[cfg(target_os = "linux")]
fn apply_linux_compiler_limits() -> io::Result<()> {
    apply_rlimit(libc::RLIMIT_AS, 2 * 1024 * 1024 * 1024)?;
    disable_dumpable();
    unsafe { libc::prctl(libc::PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0); }
    Ok(())
}

#[cfg(not(target_os = "linux"))]
fn apply_linux_compiler_limits() -> io::Result<()> {
    Ok(())
}
