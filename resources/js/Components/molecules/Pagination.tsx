import { Link } from '@inertiajs/react';
import type { PaginationLink } from '@/types/pagination';

function linkClasses(active: boolean, hasUrl: boolean): string {
    if (active) {
        return 'btn-obsidian text-white';
    }
    if (!hasUrl) {
        return 'border border-[#EAECEF] bg-white/60 text-[#9CA3AF] pointer-events-none';
    }
    return 'border border-[#E5E7EB] bg-white text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]';
}

export default function Pagination({ links }: { links: PaginationLink[] }) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <nav aria-label="Paginasi" className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
            {links.map((link, index) => (
                <Link
                    key={`${link.label}-${index}`}
                    href={link.url ?? '#'}
                    aria-current={link.active ? 'page' : undefined}
                    className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full px-3 text-xs font-medium transition ${linkClasses(link.active, link.url !== null)}`}
                    dangerouslySetInnerHTML={{ __html: link.label }}
                />
            ))}
        </nav>
    );
}
