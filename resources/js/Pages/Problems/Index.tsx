import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput } from '@/Components/atoms/FormControls';
import Icon from '@/Components/atoms/Icon';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import StatusProgressRow from '@/Components/molecules/StatusProgressRow';
import AppLayout from '@/Layouts/AppLayout';
import type { Difficulty, ProblemSummary } from '@/types/problem';
import { formatMb } from '@/utils/format';

interface ProblemFilters {
    search: string;
    scoring_type: string;
    difficulty: string;
}

const DIFFICULTY_TONES: Record<Difficulty, PillTone> = {
    easy: 'emerald',
    medium: 'cobalt',
    hard: 'magenta',
};

const DIFFICULTY_OPTIONS: readonly SegmentOption<string>[] = [
    { value: '', label: 'Semua', ariaLabel: 'Semua tingkat kesulitan' },
    { value: 'easy', label: 'Easy', ariaLabel: 'Filter soal Easy' },
    { value: 'medium', label: 'Medium', ariaLabel: 'Filter soal Medium' },
    { value: 'hard', label: 'Hard', ariaLabel: 'Filter soal Hard' },
];

const MODE_OPTIONS: readonly SegmentOption<string>[] = [
    { value: '', label: 'Semua', ariaLabel: 'Semua mode penilaian' },
    { value: 'icpc', label: 'ICPC', ariaLabel: 'Filter mode ICPC' },
    { value: 'ioi', label: 'IOI', ariaLabel: 'Filter mode IOI' },
];

function visitProblems(next: ProblemFilters): void {
    router.get('/problems', { ...next }, { preserveState: true, replace: true });
}

function AcceptanceCell({ accepted, total }: { accepted: number; total: number }) {
    if (total === 0) {
        return <span className="font-mono text-xs text-[#9CA3AF]">Belum ada submit</span>;
    }
    const rate = Math.round((accepted / total) * 100);
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-kpi">
                <span className="font-semibold text-[#141416]">{rate}%</span>
                <span className="text-[#767A82]">{accepted}/{total} AC</span>
            </div>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#F2F3F5]">
                <div className="hatch-fill-emerald h-full rounded-full" style={{ width: `${rate}%` }} />
            </div>
        </div>
    );
}

function ProblemFilterBar({ filters }: { filters: ProblemFilters }) {
    const [search, setSearch] = useState(filters.search);
    const hasFilter = Boolean(filters.search || filters.difficulty || filters.scoring_type);

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        visitProblems({ ...filters, search });
    };

    return (
        <SurfaceCard padding="sm" className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <form onSubmit={submitSearch} className="relative flex flex-1 items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#767A82]">
                        <Icon name="search" className="h-4 w-4" />
                    </span>
                    <FormInput
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul atau slug soal..."
                        aria-label="Cari soal"
                        className="h-[38px] !rounded-full pl-9"
                    />
                </div>
                <Button type="submit" variant="obsidian" size="sm" className="min-h-[38px] px-4">Cari</Button>
                {hasFilter && (
                    <Button variant="ghost" size="sm" href="/problems" className="min-h-[38px]">Reset</Button>
                )}
            </form>

            <div className="flex flex-wrap items-center gap-2.5">
                <SegmentedSwitcher
                    value={filters.difficulty}
                    options={DIFFICULTY_OPTIONS}
                    onChange={(difficulty) => visitProblems({ ...filters, search, difficulty })}
                />
                <SegmentedSwitcher
                    value={filters.scoring_type}
                    options={MODE_OPTIONS}
                    onChange={(scoring_type) => visitProblems({ ...filters, search, scoring_type })}
                />
            </div>
        </SurfaceCard>
    );
}

function ProblemTableRow({ problem }: { problem: ProblemSummary }) {
    return (
        <tr className="group transition hover:bg-[#F6F7F9]">
            <td className="px-5 py-4 text-center">
                {problem.solved ? (
                    <span title="Solved" className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#E9F8ED] text-[#0A7A22]">
                        <Icon name="check-circle" className="h-4 w-4" />
                    </span>
                ) : (
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" title="Belum selesai" />
                )}
            </td>
            <td className="px-5 py-4">
                <Link href={`/problems/${problem.slug}`} className="text-[15px] font-medium text-[#141416] transition group-hover:text-[#1A76FF]">
                    {problem.title}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] text-[#767A82]">/{problem.slug}</span>
                    {problem.tags.map((tag) => (
                        <Pill key={tag} tone="neutral" className="!px-2 !py-0.5 !text-[10px]">{tag}</Pill>
                    ))}
                </div>
            </td>
            <td className="px-5 py-4">
                <Pill tone={DIFFICULTY_TONES[problem.difficulty]} className="capitalize">{problem.difficulty}</Pill>
            </td>
            <td className="px-5 py-4">
                <Pill tone="chip" className="font-mono uppercase">{problem.scoring_type}</Pill>
            </td>
            <td className="px-5 py-4">
                <AcceptanceCell accepted={problem.accepted_count ?? 0} total={problem.submissions_count ?? 0} />
            </td>
            <td className="px-5 py-4 font-mono text-xs text-[#767A82] tabular-kpi">
                {problem.time_limit_ms} ms, {formatMb(problem.memory_limit_kb)}
            </td>
            <td className="px-5 py-4 text-right">
                <Button variant="circle" size="icon" href={`/problems/${problem.slug}`} ariaLabel={`Kerjakan ${problem.title}`} className="!h-9 !w-9">
                    <Icon name="arrow-up-right" className="h-4 w-4" />
                </Button>
            </td>
        </tr>
    );
}

export default function Index({ problems, filters }: { problems: ProblemSummary[]; filters: ProblemFilters }) {
    const solvedCount = problems.filter((p) => p.solved).length;
    const solvePercent = problems.length > 0 ? Math.round((solvedCount / problems.length) * 100) : 0;

    return (
        <AppLayout>
            <Head title="Arsip Soal" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title="Arsip Soal"
                    subtitle="Latihan pemrograman kompetitif mode ICPC dan IOI dengan evaluasi otomatis."
                    actions={
                        problems.length > 0 ? (
                            <div className="w-60 rounded-2xl bg-white px-4 py-3 shadow-xs">
                                <StatusProgressRow label="Progres selesai" valueText={`${solvedCount}/${problems.length} soal`} percent={solvePercent} tone="emerald" />
                            </div>
                        ) : undefined
                    }
                />

                <ProblemFilterBar filters={filters} />

                {problems.length === 0 ? (
                    <EmptyStateCard title="Tidak ada soal yang cocok" reason="Belum ada soal publik yang sesuai dengan filter pencarian Anda." actionLabel="Reset Filter" actionHref="/problems" />
                ) : (
                    <SurfaceCard padding="none" className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                            <thead className="bg-[#F6F7F9] text-[11px] font-semibold uppercase tracking-wider text-[#767A82]">
                                <tr>
                                    <th className="w-16 px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5">Soal</th>
                                    <th className="px-5 py-3.5">Kesulitan</th>
                                    <th className="px-5 py-3.5">Mode</th>
                                    <th className="px-5 py-3.5">Rasio AC</th>
                                    <th className="px-5 py-3.5">Batasan</th>
                                    <th className="w-16 px-5 py-3.5 text-right">Buka</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EAECEF]">
                                {problems.map((p) => <ProblemTableRow key={p.id} problem={p} />)}
                            </tbody>
                        </table>
                    </SurfaceCard>
                )}
            </div>
        </AppLayout>
    );
}
