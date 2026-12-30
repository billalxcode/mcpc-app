import { Link } from '@inertiajs/react';
import type { PaginationLink } from '@/types/pagination';

function cleanLabel(label: string): string {
    return label.replace('&laquo;', '«').replace('&raquo;', '»');
}

export default function Pagination({ links }: { links: PaginationLink[] }) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <div className="flex flex-wrap gap-1.5">
            {links.map((link, idx) =>
                link.url ? (
                    <Link
                        key={idx}
                        href={link.url}
                        preserveState
                        className={`rounded-md border px-3 py-1 text-xs font-medium ${
                            link.active
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        {cleanLabel(link.label)}
                    </Link>
                ) : (
                    <span
                        key={idx}
                        className="rounded-md border border-slate-100 px-3 py-1 text-xs text-slate-300"
                    >
                        {cleanLabel(link.label)}
                    </span>
                ),
            )}
        </div>
    );
}
