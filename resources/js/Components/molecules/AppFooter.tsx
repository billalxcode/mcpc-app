import { Link } from '@inertiajs/react';
import LogoMark from '@/Components/atoms/LogoMark';

interface FooterLink {
    label: string;
    href: string;
}

const FOOTER_LINKS: readonly FooterLink[] = [
    { label: 'Courses', href: '/courses' },
    { label: 'Problems', href: '/problems' },
    { label: 'Contests', href: '/contests' },
    { label: 'Submissions', href: '/submissions' },
    { label: 'Leaderboard', href: '/leaderboard' },
];

function FooterLinkPill({ item }: { item: FooterLink }) {
    return (
        <Link
            href={item.href}
            prefetch
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#F5F5F7] px-4 text-[13px] font-medium text-[#3A3D44] transition hover:bg-[#EAECEF] hover:text-[#141416]"
        >
            {item.label}
        </Link>
    );
}

function FooterBrand() {
    return (
        <div className="flex flex-col items-start gap-2.5">
            <LogoMark />
            <p className="max-w-md text-xs leading-relaxed text-[#5E626A]">
                Majalengka Competitive Programming Contests. Platform latihan algoritma dan kontes pemrograman daerah.
            </p>
        </div>
    );
}

function FooterBottomBar() {
    const year = new Date().getFullYear();

    return (
        <div className="mt-6 flex items-center justify-between border-t border-[#EAECEF] pt-5 text-xs text-[#5E626A]">
            <p>&copy; {year} Majalengka Competitive Programming Contests (MCPC). Hak cipta dilindungi.</p>
        </div>
    );
}

export default function AppFooter() {
    return (
        <footer className="mt-12 border-t border-[#E8E8E8] bg-white">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
                <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                    <FooterBrand />
                    <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-2">
                        {FOOTER_LINKS.map((item) => (
                            <FooterLinkPill key={item.href} item={item} />
                        ))}
                    </nav>
                </div>
                <FooterBottomBar />
            </div>
        </footer>
    );
}
