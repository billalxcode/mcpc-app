import { Head, router } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import PageHeader from '@/Components/molecules/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ScoringType } from '@/types/problem';
import { formatDateTime } from '@/utils/format';

interface ContestRow {
    id: number;
    slug: string;
    title: string;
    type: ScoringType;
    start_at: string;
    end_at: string;
    is_public: boolean;
    problems_count: number;
    participants_count: number;
}

function deleteContest(id: number, title: string): void {
    if (!window.confirm(`Hapus kontes "${title}"?`)) {
        return;
    }
    router.delete(`/admin/contests/${id}`);
}

function ContestRowItem({ contest }: { contest: ContestRow }) {
    return (
        <tr className="hover:bg-[#F6F7F9]">
            <td className="px-5 py-3.5">
                <div className="font-medium text-[#141416]">{contest.title}</div>
                <div className="font-mono text-xs text-[#767A82]">/{contest.slug}</div>
            </td>
            <td className="px-5 py-3.5"><Pill tone="chip" className="font-mono uppercase">{contest.type}</Pill></td>
            <td className="px-5 py-3.5 text-xs text-[#4C4C4C]">{formatDateTime(contest.start_at)}</td>
            <td className="px-5 py-3.5 text-xs text-[#4C4C4C] tabular-kpi">{contest.problems_count} soal, {contest.participants_count} peserta</td>
            <td className="px-5 py-3.5"><Pill tone={contest.is_public ? 'emerald' : 'neutral'}>{contest.is_public ? 'Publik' : 'Draft'}</Pill></td>
            <td className="px-5 py-3.5 text-right space-x-2">
                <Button variant="outline" size="sm" href={`/admin/contests/${contest.id}/edit`}>Edit</Button>
                <Button variant="danger" size="sm" onClick={() => deleteContest(contest.id, contest.title)}>Hapus</Button>
            </td>
        </tr>
    );
}

export default function Index({ contests }: { contests: ContestRow[] }) {
    return (
        <AppLayout>
            <Head title="Kelola Kontes" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader
                    title="Kelola Kontes"
                    subtitle="Atur jadwal kontes, mode ICPC/IOI, freeze scoreboard, dan daftar soal."
                    actions={
                        <Button variant="obsidian" href="/admin/contests/create">
                            <Icon name="plus" className="h-3.5 w-3.5" />
                            <span>Buat Kontes</span>
                        </Button>
                    }
                />
                <SurfaceCard padding="none" className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                        <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                            <tr>
                                <th className="px-5 py-3.5">Kontes</th>
                                <th className="px-5 py-3.5">Mode</th>
                                <th className="px-5 py-3.5">Jadwal</th>
                                <th className="px-5 py-3.5">Soal, Peserta</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECEF]">
                            {contests.map((contest) => <ContestRowItem key={contest.id} contest={contest} />)}
                        </tbody>
                    </table>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}
