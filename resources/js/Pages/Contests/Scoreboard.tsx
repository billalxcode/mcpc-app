import { Head, Link, router } from '@inertiajs/react';
import { useMemo } from 'react';
import ScoreboardTable from '@/Components/contests/ScoreboardTable';
import PageHeader from '@/Components/molecules/PageHeader';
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
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <div>
                    <Link href={`/contests/${contest.slug}`} className="text-xs font-medium text-[#767A82] hover:text-[#141416]">
                        Kembali ke Kontes
                    </Link>
                    <div className="mt-2">
                        <PageHeader title={`Scoreboard: ${contest.title}`} actions={<RegionToggle region={region} onChange={switchRegion} />} />
                    </div>
                </div>
                {scoreboard.is_frozen && (
                    <div className="rounded-2xl border border-[#C7DDFF] bg-[#EAF2FF] px-5 py-3 text-sm text-[#125AD6]">
                        Scoreboard sedang dalam masa <strong>Freeze</strong> menjelang akhir kontes.
                    </div>
                )}
                <ScoreboardTable type={contest.type} problems={scoreboard.problems} rows={scoreboard.rows} />
            </div>
        </AppLayout>
    );
}
