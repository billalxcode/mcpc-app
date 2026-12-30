import { Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Avatar from '@/Components/atoms/Avatar';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import type { AuthUser } from '@/types';

function QuickActivityPopover({ user, onClose }: { user: AuthUser; onClose: () => void }) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div role="dialog" aria-label="Pintasan aktivitas" className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#EAECEF] bg-white p-3 shadow-lg z-40">
            <div className="mb-2 flex items-center justify-between border-b border-[#EAECEF] pb-2">
                <span className="text-xs font-semibold text-[#141416]">{user.name}</span>
                <MajalengkaBadge verified={user.is_majalengka_verified} compact />
            </div>
            <div className="space-y-1 text-xs">
                <Link href="/submissions" onClick={onClose} className="block rounded-xl px-3 py-2 font-medium text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]">
                    Riwayat Submission Saya
                </Link>
                <Link href="/contests" onClick={onClose} className="block rounded-xl px-3 py-2 font-medium text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]">
                    Jadwal Kontes Aktif
                </Link>
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="w-full rounded-xl px-3 py-2 text-left font-medium text-[#C82333] hover:bg-[#FEE2E2]/60"
                >
                    Keluar dari Akun
                </button>
            </div>
        </div>
    );
}

export default function UserActionCluster({ user }: { user: AuthUser | null }) {
    const [menuOpen, setMenuOpen] = useState(false);

    if (!user) {
        return (
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" href="/login">Masuk</Button>
                <Button variant="obsidian" size="sm" href="/register">Daftar</Button>
            </div>
        );
    }

    return (
        <div className="relative flex items-center gap-2">
            <Button variant="circle" size="icon" href="/profile" ariaLabel="Pengaturan profil" className="hidden sm:inline-flex">
                <Icon name="settings" className="h-[18px] w-[18px]" />
            </Button>
            <Button variant="circle" size="icon" ariaLabel="Pintasan aktivitas akun" onClick={() => setMenuOpen((v) => !v)} className="relative">
                <Icon name="bell" className="h-[18px] w-[18px]" />
                {user.is_majalengka_verified && (
                    <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#0FAA28] ring-2 ring-white" />
                )}
            </Button>
            <Link href={`/users/${user.username}`} aria-label={`Profil ${user.username}`} className="rounded-full transition hover:opacity-90">
                <Avatar name={user.name} size="md" />
            </Link>
            {menuOpen && <QuickActivityPopover user={user} onClose={() => setMenuOpen(false)} />}
        </div>
    );
}
