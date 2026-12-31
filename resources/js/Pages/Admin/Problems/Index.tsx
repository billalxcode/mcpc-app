import { Head, router } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ScoringType } from '@/types/problem';
import { formatMb } from '@/utils/format';

interface ProblemRow {
    id: number;
    slug: string;
    title: string;
    scoring_type: ScoringType;
    time_limit_ms: number;
    memory_limit_kb: number;
    is_public: boolean;
    test_cases_count: number;
    subtasks_count: number;
    author_username: string | null;
}

function deleteProblem(id: number, title: string): void {
    if (!window.confirm(`Hapus soal "${title}" beserta seluruh test case?`)) {
        return;
    }
    router.delete(`/admin/problems/${id}`);
}

function ProblemRowItem({ problem }: { problem: ProblemRow }) {
    return (
        <tr className="hover:bg-[#F6F7F9]">
            <td className="px-5 py-3.5">
                <div className="font-medium text-[#141416]">{problem.title}</div>
                <div className="font-mono text-xs text-[#767A82]">/{problem.slug}</div>
            </td>
            <td className="px-5 py-3.5"><Pill tone="chip" className="font-mono uppercase">{problem.scoring_type}</Pill></td>
            <td className="px-5 py-3.5 font-mono text-xs text-[#4C4C4C] tabular-kpi">{problem.time_limit_ms} ms, {formatMb(problem.memory_limit_kb)}</td>
            <td className="px-5 py-3.5 text-xs text-[#4C4C4C] tabular-kpi">
                {problem.test_cases_count} TC{problem.scoring_type === 'ioi' ? ` (${problem.subtasks_count} Subtask)` : ''}
            </td>
            <td className="px-5 py-3.5">
                <Pill tone={problem.is_public ? 'emerald' : 'neutral'}>{problem.is_public ? 'Publik' : 'Draft'}</Pill>
            </td>
            <td className="px-5 py-3.5 text-right space-x-2">
                <Button variant="outline" size="sm" href={`/admin/problems/${problem.id}/edit`}>Edit</Button>
                <Button variant="danger" size="sm" onClick={() => deleteProblem(problem.id, problem.title)}>Hapus</Button>
            </td>
        </tr>
    );
}

interface GraderHealth {
    status: string;
    service?: string;
    available_slots?: number;
    languages?: string[];
}

function GraderHealthStrip({ health }: { health: GraderHealth | null }) {
    const online = health?.status === 'ok';
    const languages = health?.languages ?? [];

    return (
        <SurfaceCard className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
                <Pill tone={online ? 'emerald' : 'magenta'}>
                    {online ? 'Grader Online' : 'Grader Offline'}
                </Pill>
                <span className="text-sm font-medium text-[#141416]">
                    {health?.service ?? 'mcpcbox'}
                </span>
                {online && health?.available_slots !== undefined && (
                    <span className="font-mono text-xs text-[#5E626A] tabular-kpi">
                        {health.available_slots} slot tersedia
                    </span>
                )}
            </div>
            {languages.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                    {languages.map((lang) => (
                        <Pill key={lang} tone="chip" className="font-mono text-[11px]">{lang}</Pill>
                    ))}
                </div>
            )}
        </SurfaceCard>
    );
}

export default function Index({ problems, graderHealth }: { problems: ProblemRow[]; graderHealth: GraderHealth | null }) {
    return (
        <AppLayout>
            <Head title="Kelola Soal" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title="Bank Soal (Problem Setter)"
                    subtitle="Kelola soal, batasan waktu atau memori, subtask IOI, dan test case."
                    actions={
                        <Button variant="obsidian" href="/admin/problems/create">
                            <Icon name="plus" className="h-3.5 w-3.5" />
                            <span>Buat Soal</span>
                        </Button>
                    }
                />
                <GraderHealthStrip health={graderHealth} />
                {problems.length === 0 ? (
                    <EmptyStateCard title="Belum ada soal" reason="Mulai dengan membuat soal pertama di bank soal MCPC." actionLabel="Buat Soal" actionHref="/admin/problems/create" />
                ) : (
                    <SurfaceCard padding="none" className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                            <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                                <tr>
                                    <th className="px-5 py-3.5">Judul</th>
                                    <th className="px-5 py-3.5">Mode</th>
                                    <th className="px-5 py-3.5">Limit</th>
                                    <th className="px-5 py-3.5">Test Case</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EAECEF]">
                                {problems.map((problem) => <ProblemRowItem key={problem.id} problem={problem} />)}
                            </tbody>
                        </table>
                    </SurfaceCard>
                )}
            </div>
        </AppLayout>
    );
}
