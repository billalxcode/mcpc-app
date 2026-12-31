import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState, type PropsWithChildren } from 'react';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import LogoMark from '@/Components/atoms/LogoMark';
import FloatingNavBar, {
    getStaffNav,
    isRouteActive,
    PUBLIC_NAV,
} from '@/Components/molecules/FloatingNavBar';
import UserActionCluster from '@/Components/molecules/UserActionCluster';
import type { AuthUser, SharedPageProps } from '@/types';

function MobileNavDrawer({
    open,
    user,
    onClose,
}: {
    open: boolean;
    user: AuthUser | null;
    onClose: () => void;
}) {
    const { url } = usePage();

    useEffect(() => {
        if (!open) {
            return;
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    const items = [...PUBLIC_NAV, ...getStaffNav(user)];

    return (
        <div className="border-t border-[#E8E8E8] bg-white px-4 py-4 lg:hidden">
            <nav aria-label="Navigasi seluler" className="grid gap-1.5 sm:grid-cols-2">
                {items.map((item) => {
                    const active = isRouteActive(url, item);
                    const cls = active
                        ? 'btn-obsidian text-white'
                        : 'bg-[#F2F2F2] text-[#4C4C4C] hover:bg-[#E7E8EC]';
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            className={`flex min-h-[44px] items-center rounded-full px-4 text-sm font-medium ${cls}`}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}

function FlashBanner({ success, error }: { success: string | null; error: string | null }) {
    if (!success && !error) {
        return null;
    }

    return (
        <div className="mx-auto mt-5 w-full max-w-7xl px-4 sm:px-8">
            {success && (
                <div className="rounded-2xl border border-[#BFE8C7] bg-[#E9F8ED] px-4 py-3 text-sm font-medium text-[#0A7A22]">
                    {success}
                </div>
            )}
            {error && (
                <div className="rounded-2xl border border-[#F5C2C7] bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#C82333]">
                    {error}
                </div>
            )}
        </div>
    );
}

export default function AppShellTemplate({ children }: PropsWithChildren) {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex min-h-screen flex-col bg-[#F4F5F7] text-[#141416]">
            <header className="surface-header-strip sticky top-0 z-30">
                <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
                    <div className="flex items-center gap-2.5">
                        <Button
                            variant="circle"
                            size="icon"
                            ariaLabel={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                            tooltip={mobileOpen ? 'Tutup' : 'Menu'}
                            tooltipSide="bottom"
                            tooltipAlign="start"
                            wrapperClassName="lg:hidden"
                            onClick={() => setMobileOpen((v) => !v)}
                        >
                            <Icon name={mobileOpen ? 'close' : 'menu'} className="h-[18px] w-[18px]" />
                        </Button>
                        <LogoMark />
                    </div>
                    <FloatingNavBar user={auth.user} />
                    <UserActionCluster user={auth.user} />
                </div>
                <MobileNavDrawer open={mobileOpen} user={auth.user} onClose={() => setMobileOpen(false)} />
            </header>
            <FlashBanner success={flash.success} error={flash.error} />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-[#E8E8E8] bg-white py-6 text-xs text-[#767A82]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-8">
                    <p>Majalengka Competitive Programming Contests (MCPC), Komunitas Pemrograman Kompetitif Daerah</p>
                    <p className="font-mono text-[#9CA3AF]">Laravel 13, Inertia React, mcpcbox</p>
                </div>
            </footer>
        </div>
    );
}
