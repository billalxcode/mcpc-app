import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Icon from '@/Components/atoms/Icon';
import type { AuthUser } from '@/types';

export interface NavDestination {
    label: string;
    href: string;
    exact?: boolean;
}

const PUBLIC_NAV: readonly NavDestination[] = [
    { label: 'Beranda', href: '/', exact: true },
    { label: 'Courses', href: '/courses' },
    { label: 'Problems', href: '/problems' },
    { label: 'Contests', href: '/contests' },
    { label: 'Submissions', href: '/submissions' },
    { label: 'Leaderboard', href: '/leaderboard' },
];

export function getStaffNav(user: AuthUser | null): readonly NavDestination[] {
    if (!user || (user.role !== 'admin' && user.role !== 'setter')) {
        return [];
    }
    const base: NavDestination[] = [
        { label: 'Kelola Kursus', href: '/admin/courses' },
        { label: 'Kelola Soal', href: '/admin/problems' },
        { label: 'Kelola Kontes', href: '/admin/contests' },
    ];
    if (user.role === 'admin') {
        base.push({ label: 'Verifikasi Wilayah', href: '/admin/participants' });
        base.push({ label: 'Sponsor', href: '/admin/sponsors' });
    }
    return base;
}

function isRouteActive(url: string, item: NavDestination): boolean {
    const cleanUrl = url.split('?')[0];
    if (item.exact) {
        return cleanUrl === item.href;
    }
    return cleanUrl === item.href || cleanUrl.startsWith(`${item.href}/`);
}

function NavPillLink({ item, currentUrl }: { item: NavDestination; currentUrl: string }) {
    const active = isRouteActive(currentUrl, item);
    const style = active
        ? 'btn-obsidian text-white'
        : 'bg-[#F2F2F2] text-[#4C4C4C] hover:bg-[#E7E8EC] hover:text-[#141416]';

    return (
        <Link href={item.href} prefetch className={`rounded-full px-4 py-2 text-[13px] font-medium transition ${style}`}>
            {item.label}
        </Link>
    );
}

function StaffDropdown({ items, currentUrl }: { items: readonly NavDestination[]; currentUrl: string }) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    if (items.length === 0) {
        return null;
    }

    const active = items.some((item) => isRouteActive(currentUrl, item));
    const triggerStyle = active
        ? 'btn-obsidian text-white'
        : 'bg-[#F2F2F2] text-[#4C4C4C] hover:bg-[#E7E8EC] hover:text-[#141416]';

    return (
        <div className="relative">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition ${triggerStyle}`}
            >
                <span>Kelola</span>
                <Icon name="chevron-down" className="h-3.5 w-3.5" />
            </button>
            {open && (
                <div className="absolute left-0 mt-2 w-48 rounded-2xl border border-[#EAECEF] bg-white p-1.5 shadow-lg z-40">
                    {items.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="block rounded-xl px-3 py-2 text-xs font-medium text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]"
                        >
                            {item.label}
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function FloatingNavBar({ user }: { user: AuthUser | null }) {
    const { url } = usePage();
    const staffNav = getStaffNav(user);

    return (
        <nav aria-label="Navigasi utama" className="hidden items-center gap-2 lg:flex">
            {PUBLIC_NAV.map((item) => (
                <NavPillLink key={item.href} item={item} currentUrl={url} />
            ))}
            <StaffDropdown items={staffNav} currentUrl={url} />
        </nav>
    );
}

export { PUBLIC_NAV, isRouteActive };
