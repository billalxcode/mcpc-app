use std::io;

#[cfg(all(target_os = "linux", any(target_arch = "x86_64", target_arch = "aarch64")))]
mod linux_bpf {
    use std::io;

    #[repr(C)]
    struct SockFilter {
        code: u16,
        jt: u8,
        jf: u8,
        k: u32,
    }

    #[repr(C)]
    struct SockFprog {
        len: u16,
        filter: *const SockFilter,
    }

    const BPF_LD_W_ABS: u16 = 0x20;
    const BPF_JMP_JEQ_K: u16 = 0x15;
    const BPF_RET_K: u16 = 0x06;
    const RET_ALLOW: u32 = 0x7fff_0000;
    const RET_EPERM: u32 = 0x0005_0001;
    const RET_KILL: u32 = 0x8000_0000;

    #[cfg(target_arch = "x86_64")]
    const EXPECTED_ARCH: u32 = 0xC000_003E;
    #[cfg(target_arch = "aarch64")]
    const EXPECTED_ARCH: u32 = 0xC000_00B7;

    const BLOCKED_SYSCALLS: &[libc::c_long] = &[
        libc::SYS_kill,
        libc::SYS_tkill,
        libc::SYS_pidfd_send_signal,
        libc::SYS_ptrace,
        libc::SYS_process_vm_readv,
        libc::SYS_process_vm_writev,
        libc::SYS_socket,
        libc::SYS_mount,
        libc::SYS_umount2,
        libc::SYS_unshare,
        libc::SYS_setns,
        libc::SYS_pivot_root,
        libc::SYS_chroot,
        libc::SYS_bpf,
        libc::SYS_keyctl,
        libc::SYS_add_key,
        libc::SYS_request_key,
        libc::SYS_perf_event_open,
        libc::SYS_io_uring_setup,
    ];

    fn ins(code: u16, jt: u8, jf: u8, k: u32) -> SockFilter {
        SockFilter { code, jt, jf, k }
    }

    fn build_filter(own_pid: u32) -> Vec<SockFilter> {
        let mut f = vec![
            ins(BPF_LD_W_ABS, 0, 0, 4),
            ins(BPF_JMP_JEQ_K, 1, 0, EXPECTED_ARCH),
            ins(BPF_RET_K, 0, 0, RET_KILL),
            ins(BPF_LD_W_ABS, 0, 0, 0),
        ];
        append_blocked_syscalls(&mut f);
        append_tgkill_guard(&mut f, own_pid);
        f.push(ins(BPF_RET_K, 0, 0, RET_ALLOW));
        f
    }

    fn append_blocked_syscalls(f: &mut Vec<SockFilter>) {
        for &nr in BLOCKED_SYSCALLS {
            f.push(ins(BPF_JMP_JEQ_K, 0, 1, nr as u32));
            f.push(ins(BPF_RET_K, 0, 0, RET_EPERM));
        }
    }

    fn append_tgkill_guard(f: &mut Vec<SockFilter>, own_pid: u32) {
        f.push(ins(BPF_JMP_JEQ_K, 0, 3, libc::SYS_tgkill as u32));
        f.push(ins(BPF_LD_W_ABS, 0, 0, 16));
        f.push(ins(BPF_JMP_JEQ_K, 1, 0, own_pid));
        f.push(ins(BPF_RET_K, 0, 0, RET_EPERM));
    }

    pub fn install() -> io::Result<()> {
        let pid = unsafe { libc::getpid() } as u32;
        let filter = build_filter(pid);
        let prog = SockFprog { len: filter.len() as u16, filter: filter.as_ptr() };
        let rc = unsafe { libc::prctl(libc::PR_SET_SECCOMP, libc::SECCOMP_MODE_FILTER, &prog) };
        if rc != 0 {
            return Err(io::Error::last_os_error());
        }
        Ok(())
    }
}

#[cfg(all(target_os = "linux", any(target_arch = "x86_64", target_arch = "aarch64")))]
pub fn apply_sandbox_seccomp() -> io::Result<()> {
    linux_bpf::install()
}

#[cfg(not(all(target_os = "linux", any(target_arch = "x86_64", target_arch = "aarch64"))))]
#[allow(dead_code)]
pub fn apply_sandbox_seccomp() -> io::Result<()> {
    Ok(())
}
