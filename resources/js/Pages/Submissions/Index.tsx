import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput, FormSelect } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import Pagination from '@/Components/molecules/Pagination';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import VerdictBadge from '@/Components/VerdictBadge';
import AppLayout from '@/Layouts/AppLayout';
import type { PaginatedData } from '@/types/pagination';
import type { SubmissionRow } from '@/types/submission';
import { formatKb, formatMs } from '@/utils/format';

function SubmissionFilterForm({ filters }: { filters: { username: string; verdict: string } }) {
    const [username, setUsername] = useState(filters.username);
    const [verdict, setVerdict] = useState(filters.verdict);

    const apply = (e: FormEvent) => {
        e.preventDefault();
        router.get('/submissions', { username, verdict }, { preserveState: true, replace: true });
    };

    return (
        <form onSubmit={apply} className="flex flex-wrap items-center gap-2">
            <FormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Filter username..." aria-label="Filter username" className="h-[38px] w-44 !rounded-full" />
            <FormSelect value={verdict} onChange={(e) => setVerdict(e.target.value)} aria-label="Filter verdict" className="h-[38px] w-48 !rounded-full !py-1.5">
                <option value="">Semua Verdict</option>
                <option value="accepted">Accepted</option>
                <option value="wrong_answer">Wrong Answer</option>
                <option value="time_limit_exceeded">Time Limit Exceeded</option>
                <option value="runtime_error">Runtime Error</option>
                <option value="compilation_error">Compilation Error</option>
            </FormSelect>
            <Button type="submit" variant="obsidian" size="sm" className="min-h-[38px] px-4">Filter</Button>
        </form>
    );
}

export default function Index({ submissions, filters }: { submissions: PaginatedData<SubmissionRow>; filters: { username: string; verdict: string } }) {
    return (
        <AppLayout>
            <Head title="Daftar Submissions" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Riwayat Submissions" subtitle="Evaluasi solusi kode dari seluruh peserta secara langsung." actions={<SubmissionFilterForm filters={filters} />} />
                {submissions.data.length === 0 ? (
                    <EmptyStateCard icon="clipboard-task" title="Belum ada submission" reason="Belum ada pengiriman kode yang sesuai dengan filter Anda." actionLabel="Buka Arsip Soal" actionHref="/problems" />
                ) : (
                    <SurfaceCard padding="none" className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                            <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wide text-[#767A82]">
                                <tr>
                                    <th className="px-5 py-3.5">ID</th>
                                    <th className="px-5 py-3.5">Peserta</th>
                                    <th className="px-5 py-3.5">Soal</th>
                                    <th className="px-5 py-3.5">Bahasa</th>
                                    <th className="px-5 py-3.5">Verdict</th>
                                    <th className="px-5 py-3.5">Skor</th>
                                    <th className="px-5 py-3.5">Waktu, Memori</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EAECEF]">
                                {submissions.data.map((sub) => (
                                    <tr key={sub.id} className="hover:bg-[#F6F7F9]">
                                        <td className="px-5 py-3.5 font-mono text-xs"><Link href={`/submissions/${sub.id}`} className="font-semibold text-[#1A76FF] hover:underline">#{sub.id}</Link></td>
                                        <td className="px-5 py-3.5">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Link href={`/users/${sub.username}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">{sub.username}</Link>
                                                <MajalengkaBadge verified={sub.is_majalengka_verified} compact />
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5"><Link href={`/problems/${sub.problem_slug}`} className="text-[#4C4C4C] hover:text-[#1A76FF]">{sub.problem_title}</Link></td>
                                        <td className="px-5 py-3.5"><Pill tone="chip" className="font-mono">{sub.language_code}</Pill></td>
                                        <td className="px-5 py-3.5"><VerdictBadge verdict={sub.verdict} label={sub.verdict_label} /></td>
                                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#141416] tabular-kpi">{sub.score}</td>
                                        <td className="px-5 py-3.5 font-mono text-xs text-[#767A82] tabular-kpi">{formatMs(sub.max_time_ms)}, {formatKb(sub.max_memory_kb)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </SurfaceCard>
                )}
                <Pagination links={submissions.links} />
            </div>
        </AppLayout>
    );
}
