import { Head, Link, router } from '@inertiajs/react';
import { useMemo } from 'react';
import ScoreboardTable from '@/Components/contests/ScoreboardTable';
import RegionToggle from '@/Components/ui/RegionToggle';
import { useEchoReload } from '@/hooks/useEchoReload';
import AppLayout from '@/Layouts/AppLayout';
import type { RegionFilter, ScoreboardProblem, ScoreboardRow } from '@/types/contest';
import type { ScoringType } from '@/types/problem';

export default function Scoreboard({
    contest,
    region,
    scoreboard,
}: {
    contest: { id: number; slug: string; title: string; type: ScoringType };
    region: RegionFilter;
    scoreboard: { is_frozen: boolean; problems: ScoreboardProblem[]; rows: ScoreboardRow[] };
}) {
    const reloadKeys = useMemo(() => ['scoreboard'], []);
    useEchoReload({ channel: `contests.${contest.id}.scoreboard`, event: 'SubmissionJudged', only: reloadKeys });

    const switchRegion = (next: RegionFilter) => {
        router.get(`/contests/${contest.slug}/scoreboard`, { region: next }, { preserveState: true, replace: true });
    };

    return (
        <AppLayout>
            <Head title={`Scoreboard - ${contest.title}`} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link href={`/contests/${contest.slug}`} className="text-xs font-medium text-blue-600 hover:underline">&larr; Kembali ke Kontes</Link>
                        <h1 className="mt-1 text-xl font-bold text-slate-900">Scoreboard: {contest.title}</h1>
                    </div>
                    <RegionToggle region={region} onChange={switchRegion} />
                </div>
                {scoreboard.is_frozen && (
                    <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
                        Scoreboard sedang dalam masa <strong>Freeze</strong> menjelang akhir kontes.
                    </div>
                )}
                <ScoreboardTable type={contest.type} problems={scoreboard.problems} rows={scoreboard.rows} />
            </div>
        </AppLayout>
    );
}
