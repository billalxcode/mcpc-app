import { Link, router } from '@inertiajs/react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import { useCountdown } from '@/hooks/useCountdown';
import type { ContestDetail } from '@/types/contest';
import { formatDateTime } from '@/utils/format';

function ContestActionButtons({
    contest,
    isAuthenticated,
}: {
    contest: ContestDetail;
    isAuthenticated: boolean;
}) {
    const canVirtual = isAuthenticated && contest.status === 'ended' && !contest.virtual_ends_at;
    const canRegister = isAuthenticated && contest.status !== 'ended' && !contest.is_registered;

    return (
        <div className="flex flex-wrap items-center gap-3">
            <Link href={`/contests/${contest.slug}/scoreboard`} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Live Scoreboard
            </Link>
            {canVirtual && (
                <button type="button" onClick={() => router.post(`/contests/${contest.slug}/virtual`)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                    Mulai Virtual Contest
                </button>
            )}
            {contest.virtual_ends_at && (
                <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700">
                    Virtual aktif s.d. {new Date(contest.virtual_ends_at).toLocaleTimeString('id-ID')}
                </span>
            )}
            {canRegister && (
                <button type="button" onClick={() => router.post(`/contests/${contest.slug}/register`)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                    Daftar Kontes
                </button>
            )}
            {contest.is_registered && !contest.virtual_ends_at && (
                <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">Terdaftar</span>
            )}
        </div>
    );
}

export default function ContestHeaderCard({
    contest,
    isAuthenticated,
}: {
    contest: ContestDetail;
    isAuthenticated: boolean;
}) {
    const countdown = useCountdown(contest.start_at, contest.end_at);

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold uppercase text-slate-700">{contest.type}</span>
                        <span className="text-xs font-medium uppercase text-slate-500">{contest.status}</span>
                    </div>
                    <h1 className="mt-2 text-2xl font-bold text-slate-900">{contest.title}</h1>
                    <p className="mt-1 text-xs text-slate-500">{formatDateTime(contest.start_at)} &mdash; {formatDateTime(contest.end_at)}</p>
                    <p className="mt-2 inline-block rounded bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-white">{countdown}</p>
                </div>
                <ContestActionButtons contest={contest} isAuthenticated={isAuthenticated} />
            </div>
            {contest.description_md && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                    <MarkdownRenderer content={contest.description_md} />
                </div>
            )}
        </div>
    );
}
