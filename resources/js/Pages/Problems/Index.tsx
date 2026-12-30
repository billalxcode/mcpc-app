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
import AppLayout from '@/Layouts/AppLayout';
import type { Difficulty, ProblemSummary } from '@/types/problem';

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

function formatAcceptance(accepted: number, total: number): string {
    if (total === 0) {
        return '-';
    }
    return `${accepted}/${total}`;
}

function ProblemFilterBar({ filters }: { filters: ProblemFilters }) {
    const [search, setSearch] = useState(filters.search);
    const hasFilter = Boolean(filters.search || filters.difficulty || filters.scoring_type);

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        visitProblems({ ...filters, search });
    };

    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <form onSubmit={submitSearch} className="flex flex-1 items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#767A82]">
                        <Icon name="search" className="h-4 w-4" />
                    </span>
                    <FormInput
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul soal..."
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
        </div>
    );
}

function ProblemTableRow({ problem }: { problem: ProblemSummary }) {
    return (
        <tr className="transition hover:bg-[#F6F7F9]">
            <td className="px-5 py-3.5">
                <Link href={`/problems/${problem.slug}`} className="inline-flex items-center gap-2 font-medium text-[#141416] hover:text-[#1A76FF]">
                    <span>{problem.title}</span>
                    {problem.solved && (
                        <span title="Solved" className="text-[#0A7A22]">
                            <Icon name="check-circle" className="h-4 w-4" />
                        </span>
                    )}
                </Link>
            </td>
            <td className="px-5 py-3.5">
                <Pill tone={DIFFICULTY_TONES[problem.difficulty]} className="capitalize">{problem.difficulty}</Pill>
            </td>
            <td className="px-5 py-3.5 font-mono text-xs uppercase text-[#4C4C4C]">
                {problem.scoring_type}
            </td>
            <td className="px-5 py-3.5 text-right font-mono text-xs text-[#767A82] tabular-kpi">
                {formatAcceptance(problem.accepted_count ?? 0, problem.submissions_count ?? 0)}
            </td>
        </tr>
    );
}

export default function Index({ problems, filters }: { problems: ProblemSummary[]; filters: ProblemFilters }) {
    return (
        <AppLayout>
            <Head title="Arsip Soal" />
            <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Arsip Soal" subtitle="Pilih soal untuk mulai berlatih dan kirim solusi." />

                <ProblemFilterBar filters={filters} />

                {problems.length === 0 ? (
                    <EmptyStateCard title="Tidak ada soal yang cocok" reason="Belum ada soal publik yang sesuai dengan filter pencarian Anda." actionLabel="Reset Filter" actionHref="/problems" />
                ) : (
                    <SurfaceCard padding="none" className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                            <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wider text-[#767A82]">
                                <tr>
                                    <th className="px-5 py-3.5">Soal</th>
                                    <th className="w-32 px-5 py-3.5">Kesulitan</th>
                                    <th className="w-28 px-5 py-3.5">Mode</th>
                                    <th className="w-28 px-5 py-3.5 text-right">AC</th>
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
