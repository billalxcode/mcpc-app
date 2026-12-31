import { Link } from '@inertiajs/react';

export default function LogoMark({ href = '/' }: { href?: string }) {
    return (
        <Link
            href={href}
            className="inline-flex items-center gap-2.5 rounded-full bg-[#F5F5F7] px-4 py-2 text-[#141416] transition hover:bg-[#ECEEF2]"
        >
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#141416]" fill="currentColor" aria-hidden="true">
                <path d="M5 4h5l2 5 2-5h5v16h-3.6V9.8L13.3 15h-2.6L8.6 9.8V20H5V4Z" />
            </svg>
            <span className="text-[17px] font-semibold tracking-tight">MCPC</span>
        </Link>
    );
}
