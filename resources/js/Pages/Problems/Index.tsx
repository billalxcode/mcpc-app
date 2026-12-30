import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput, FormSelect } from '@/Components/atoms/FormControls';
import Icon from '@/Components/atoms/Icon';
import Pill, { type PillTone } from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { Difficulty, ProblemSummary } from '@/types/problem';
import { formatMb } from '@/utils/format';

const DIFFICULTY_TONES: Record<Difficulty, PillTone> = {
    easy: 'emerald',
    medium: 'cobalt',
    hard: 'magenta',
};

function ProblemFilterForm({ filters }: { filters: { search: string; scoring_type: string; difficulty: string } }) {
    const [search, setSearch] = useState(filters.search);
    const [scoringType, setScoringType] = useState(filters.scoring_type);
    const [difficulty, setDifficulty] = useState(filters.difficulty);

    const apply = (e: FormEvent) => {
        e.preventDefault();
        router.get('/problems', { search, scoring_type: scoringType, difficulty }, { preserveState: true, replace: true });
    };

    return (
        <form onSubmit={apply} className="flex flex-wrap items-center gap-2">
            <FormInput type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari judul soal..." aria-label="Cari soal" className="h-[38px] w-48 !rounded-full" />
            <FormSelect value={difficulty} onChange={(e) => setDifficulty(e.target.value)} aria-label="Filter kesulitan" className="h-[38px] w-36 !rounded-full !py-1.5">
                <option value="">Kesulitan</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
            </FormSelect>
            <FormSelect value={scoringType} onChange={(e) => setScoringType(e.target.value)} aria-label="Filter mode" className="h-[38px] w-28 !rounded-full !py-1.5">
                <option value="">Mode</option>
                <option value="icpc">ICPC</option>
                <option value="ioi">IOI</option>
            </FormSelect>
            <Button type="submit" variant="obsidian" size="sm" className="min-h-[38px] px-4">Filter</Button>
        </form>
    );
}

function ProblemTableRow({ problem }: { problem: ProblemSummary }) {
    return (
        <tr className="transition hover:bg-[#F6F7F9]">
            <td className="px-5 py-4 text-center">
                {problem.solved ? (
                    <span title="Solved" className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E9F8ED] text-[#0A7A22]">
                        <Icon name="check-circle" className="h-4 w-4" />
                    </span>
                ) : (
                    <span className="text-xs text-[#9CA3AF]">-</span>
                )}
            </td>
            <td className="px-5 py-4">
                <Link href={`/problems/${problem.slug}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">
                    {problem.title}
                </Link>
                {problem.tags.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {problem.tags.map((tag) => <Pill key={tag} tone="neutral" className="!px-2 !py-0.5 !text-[10px]">{tag}</Pill>)}
                    </div>
                )}
            </td>
            <td className="px-5 py-4">
                <Pill tone={DIFFICULTY_TONES[problem.difficulty]} className="capitalize">{problem.difficulty}</Pill>
            </td>
            <td className="px-5 py-4">
                <Pill tone="chip" className="font-mono uppercase">{problem.scoring_type}</Pill>
            </td>
            <td className="px-5 py-4 font-mono text-xs text-[#767A82] tabular-kpi">
                {problem.time_limit_ms} ms, {formatMb(problem.memory_limit_kb)}
            </td>
        </tr>
    );
}

export default function Index({ problems, filters }: { problems: ProblemSummary[]; filters: { search: string; scoring_type: string; difficulty: string } }) {
    return (
        <AppLayout>
            <Head title="Arsip Soal" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Arsip Soal" subtitle="Latihan soal pemrograman kompetitif mode ICPC dan IOI." actions={<ProblemFilterForm filters={filters} />} />
                {problems.length === 0 ? (
                    <EmptyStateCard title="Tidak ada soal yang cocok" reason="Belum ada soal publik yang sesuai dengan filter pencarian Anda." actionLabel="Reset Filter" actionHref="/problems" />
                ) : (
                    <SurfaceCard padding="none" className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                            <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                                <tr>
                                    <th className="w-16 px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5">Soal</th>
                                    <th className="px-5 py-3.5">Kesulitan</th>
                                    <th className="px-5 py-3.5">Mode</th>
                                    <th className="px-5 py-3.5">Batasan</th>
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
