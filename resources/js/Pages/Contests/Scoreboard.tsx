import { Head, Link, router } from '@inertiajs/react';
import { useMemo } from 'react';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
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
                <div className="space-y-3">
                    <Link href={`/contests/${contest.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#4C4C4C] shadow-xs transition hover:text-[#141416]">
                        <Icon name="arrow-left" className="h-3.5 w-3.5" />
                        <span>Kembali ke Kontes</span>
                    </Link>
                    <PageHeader
                        title={`Scoreboard: ${contest.title}`}
                        subtitle={`${contest.type.toUpperCase()}, ${scoreboard.rows.length} peserta`}
                        actions={<RegionToggle region={region} onChange={switchRegion} />}
                    />
                </div>
                {scoreboard.is_frozen && (
                    <div className="flex items-center gap-2 rounded-2xl border border-[#C7DDFF] bg-[#EAF2FF] px-5 py-3 text-sm text-[#125AD6]">
                        <Pill tone="cobalt">Frozen</Pill>
                        <span>Scoreboard dibekukan menjelang akhir kontes.</span>
                    </div>
                )}
                <ScoreboardTable contestSlug={contest.slug} type={contest.type} problems={scoreboard.problems} rows={scoreboard.rows} />
            </div>
        </AppLayout>
    );
}
