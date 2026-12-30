import { Link } from '@inertiajs/react';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import VerdictBadge from '@/Components/VerdictBadge';
import type { SubmissionSummary } from '@/types/submission';
import { formatDateTime, formatKb, formatMs } from '@/utils/format';

function SubmissionRow({ sub }: { sub: SubmissionSummary }) {
    const scoreTone = sub.score >= 100 ? 'text-[#0A7A22]' : 'text-[#141416]';

    return (
        <tr className="transition hover:bg-[#F6F7F9]">
            <td className="px-3.5 py-3">
                <Link href={`/submissions/${sub.id}`} className="font-mono text-xs font-semibold text-[#1A76FF] hover:underline">
                    #{sub.id}
                </Link>
                {sub.created_at && (
                    <div className="mt-0.5 text-[10px] text-[#767A82]">{formatDateTime(sub.created_at)}</div>
                )}
            </td>
            <td className="px-3 py-3">
                {sub.language_code && <Pill tone="chip" className="font-mono !px-2 !py-0.5 !text-[10px]">{sub.language_code}</Pill>}
            </td>
            <td className="px-3 py-3">
                <VerdictBadge verdict={sub.verdict} label={sub.verdict_label} />
            </td>
            <td className={`px-3 py-3 text-right font-mono text-xs font-semibold tabular-kpi ${scoreTone}`}>
                {sub.score}
            </td>
            <td className="px-3 py-3 text-right font-mono text-[11px] text-[#767A82] tabular-kpi">
                {formatMs(sub.max_time_ms ?? null)}, {formatKb(sub.max_memory_kb ?? null)}
            </td>
            <td className="px-3 py-3 text-right">
                <Link
                    href={`/submissions/${sub.id}`}
                    aria-label={`Detail submission #${sub.id}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#EEEFF1] text-[#374151] transition hover:bg-[#E2E4E9] hover:text-[#141416]"
                >
                    <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                </Link>
            </td>
        </tr>
    );
}

export default function RecentSubmissionsCard({ submissions }: { submissions: SubmissionSummary[] }) {
    if (submissions.length === 0) {
        return null;
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-[#141416]">Submission Terakhir Anda</h3>
                <Link href="/submissions" className="text-xs font-medium text-[#1A76FF] hover:underline">
                    Lihat semua
                </Link>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-[#EAECEF] bg-white">
                <table className="min-w-full divide-y divide-[#EAECEF] text-left text-xs">
                    <thead className="bg-[#F6F7F9] text-[10px] font-semibold uppercase tracking-wider text-[#767A82]">
                        <tr>
                            <th className="px-3.5 py-2.5">ID</th>
                            <th className="px-3 py-2.5">Bahasa</th>
                            <th className="px-3 py-2.5">Verdict</th>
                            <th className="px-3 py-2.5 text-right">Skor</th>
                            <th className="px-3 py-2.5 text-right">Resource</th>
                            <th className="w-10 px-3 py-2.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAECEF]">
                        {submissions.map((sub) => <SubmissionRow key={sub.id} sub={sub} />)}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
