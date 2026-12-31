import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Avatar from '@/Components/atoms/Avatar';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Tooltip from '@/Components/atoms/Tooltip';
import NotificationPopover from '@/Components/molecules/NotificationPopover';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import type { AuthUser, SharedPageProps } from '@/types';

type OpenMenu = 'none' | 'notifications' | 'account';

function readSeenIds(storageKey: string): string[] {
    if (typeof window === 'undefined') {
        return [];
    }
    try {
        const raw = window.localStorage.getItem(storageKey);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
        return [];
    }
}

function AccountMenuPopover({ user, onClose }: { user: AuthUser; onClose: () => void }) {
    return (
        <div role="dialog" aria-label="Menu akun" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-[#EAECEF] bg-white p-3 shadow-lg">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#EAECEF] pb-2">
                <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#141416]">{user.name}</div>
                    <div className="truncate font-mono text-[11px] text-[#767A82]">@{user.username}</div>
                </div>
                <MajalengkaBadge verified={user.is_majalengka_verified} compact />
            </div>
            <div className="space-y-1 text-xs">
                <Link href={`/users/${user.username}`} onClick={onClose} className="block rounded-xl px-3 py-2 font-medium text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]">
                    Profil Publik
                </Link>
                <Link href="/profile" onClick={onClose} className="block rounded-xl px-3 py-2 font-medium text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]">
                    Pengaturan Profil
                </Link>
                <Link href={`/submissions?username=${user.username}`} onClick={onClose} className="block rounded-xl px-3 py-2 font-medium text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]">
                    Riwayat Submission Saya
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
    const { notifications = [] } = usePage<SharedPageProps>().props;
    const [openMenu, setOpenMenu] = useState<OpenMenu>('none');
    const storageKey = user ? `mcpc_notif_seen_${user.id}` : 'mcpc_notif_seen_guest';
    const [seenIds, setSeenIds] = useState<string[]>(() => readSeenIds(storageKey));
    const rootRef = useRef<HTMLDivElement>(null);

    const unreadIds = useMemo(() => {
        const seen = new Set(seenIds);
        return new Set(notifications.filter((n) => !seen.has(n.id)).map((n) => n.id));
    }, [notifications, seenIds]);

    useEffect(() => {
        if (openMenu === 'none') {
            return;
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpenMenu('none');
            }
        };
        const onPointer = (e: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setOpenMenu('none');
            }
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('mousedown', onPointer);
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('mousedown', onPointer);
        };
    }, [openMenu]);

    if (!user) {
        return (
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" href="/login">Masuk</Button>
                <Button variant="obsidian" size="sm" href="/register">Daftar</Button>
            </div>
        );
    }

    const markAllRead = () => {
        const allIds = notifications.map((n) => n.id);
        setSeenIds(allIds);
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(allIds));
        } catch {
            // Ignore storage errors safely.
        }
    };

    return (
        <div ref={rootRef} className="relative flex items-center gap-2">
            <Button variant="circle" size="icon" href="/profile" ariaLabel="Pengaturan profil" tooltip="Pengaturan" tooltipSide="bottom" tooltipAlign="end" wrapperClassName="hidden sm:inline-flex">
                <Icon name="settings" className="h-[18px] w-[18px]" />
            </Button>
            <Button
                variant="circle"
                size="icon"
                ariaLabel="Notifikasi"
                tooltip="Notifikasi"
                tooltipSide="bottom"
                tooltipAlign="end"
                onClick={() => setOpenMenu((cur) => (cur === 'notifications' ? 'none' : 'notifications'))}
                className="relative"
            >
                <Icon name="bell" className="h-[18px] w-[18px]" />
                {unreadIds.size > 0 && (
                    <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#1A76FF] ring-2 ring-white" />
                )}
            </Button>
            <Tooltip label="Akun" side="bottom" align="end">
                <button
                    type="button"
                    aria-label={`Menu akun ${user.username}`}
                    onClick={() => setOpenMenu((cur) => (cur === 'account' ? 'none' : 'account'))}
                    className="rounded-full transition hover:opacity-90"
                >
                    <Avatar name={user.name} src={user.avatar_url} size="md" />
                </button>
            </Tooltip>
            {openMenu === 'notifications' && (
                <NotificationPopover
                    notifications={notifications}
                    unreadIds={unreadIds}
                    username={user.username}
                    onMarkAllRead={markAllRead}
                    onClose={() => setOpenMenu('none')}
                />
            )}
            {openMenu === 'account' && (
                <AccountMenuPopover user={user} onClose={() => setOpenMenu('none')} />
            )}
        </div>
    );
}
