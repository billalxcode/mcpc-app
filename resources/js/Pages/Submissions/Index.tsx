import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import Avatar from '@/Components/atoms/Avatar';
import Button from '@/Components/atoms/Button';
import { FormInput } from '@/Components/atoms/FormControls';
import Icon from '@/Components/atoms/Icon';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import PageHeader from '@/Components/molecules/PageHeader';
import Pagination from '@/Components/molecules/Pagination';
import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import VerdictBadge from '@/Components/VerdictBadge';
import AppLayout from '@/Layouts/AppLayout';
import type { PaginatedData } from '@/types/pagination';
import type { SubmissionRow } from '@/types/submission';
import { formatDateTime, formatKb, formatMs } from '@/utils/format';

interface SubmissionFilters {
    username: string;
    verdict: string;
}

const VERDICT_OPTIONS: readonly SegmentOption<string>[] = [
    { value: '', label: 'Semua', ariaLabel: 'Semua verdict' },
    { value: 'accepted', label: 'AC', ariaLabel: 'Filter Accepted' },
    { value: 'wrong_answer', label: 'WA', ariaLabel: 'Filter Wrong Answer' },
    { value: 'time_limit_exceeded', label: 'TLE', ariaLabel: 'Filter Time Limit Exceeded' },
    { value: 'compilation_error', label: 'CE', ariaLabel: 'Filter Compilation Error' },
];

function visitSubmissions(next: SubmissionFilters): void {
    router.get('/submissions', { ...next }, { preserveState: true, replace: true });
}

function SubmissionFilterBar({ filters }: { filters: SubmissionFilters }) {
    const [username, setUsername] = useState(filters.username);
    const hasFilter = Boolean(filters.username || filters.verdict);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        visitSubmissions({ ...filters, username });
    };

    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <form onSubmit={submit} className="flex flex-1 items-center gap-2">
                <div className="relative flex-1 max-w-xs">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#767A82]">
                        <Icon name="search" className="h-4 w-4" />
                    </span>
                    <FormInput
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Cari username..."
                        aria-label="Filter username"
                        className="h-[38px] !rounded-full pl-9"
                    />
                </div>
                <Button type="submit" variant="obsidian" size="sm" className="min-h-[38px] px-4">Cari</Button>
                {hasFilter && (
                    <Button variant="ghost" size="sm" href="/submissions" className="min-h-[38px]">Reset</Button>
                )}
            </form>

            <SegmentedSwitcher
                value={filters.verdict}
                options={VERDICT_OPTIONS}
                onChange={(verdict) => visitSubmissions({ ...filters, username, verdict })}
            />
        </div>
    );
}

function SubmissionTableRow({ sub }: { sub: SubmissionRow }) {
    const scoreTone = sub.score >= 100 ? 'text-[#0A7A22]' : 'text-[#141416]';

    return (
        <tr className="transition hover:bg-[#F6F7F9]">
            <td className="px-5 py-3.5">
                <Link href={`/submissions/${sub.id}`} className="font-mono text-xs font-semibold text-[#1A76FF] hover:underline">
                    #{sub.id}
                </Link>
                {sub.created_at && (
                    <div className="mt-0.5 text-[11px] text-[#767A82] tabular-kpi">{formatDateTime(sub.created_at)}</div>
                )}
            </td>
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                    <Avatar name={sub.user_name ?? sub.username} size="sm" />
                    <div>
                        <div className="flex items-center gap-1.5">
                            <Link href={`/users/${sub.username}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">
                                {sub.username}
                            </Link>
                            <MajalengkaBadge verified={sub.is_majalengka_verified} compact />
                        </div>
                        {sub.user_name && <div className="text-[11px] text-[#767A82]">{sub.user_name}</div>}
                    </div>
                </div>
            </td>
            <td className="px-5 py-3.5">
                <Link href={`/problems/${sub.problem_slug}`} className="font-medium text-[#141416] hover:text-[#1A76FF]">
                    {sub.problem_title}
                </Link>
                {sub.contest_slug && sub.contest_title && (
                    <div className="mt-0.5 text-[11px] text-[#767A82]">
                        Kontes: <Link href={`/contests/${sub.contest_slug}`} className="hover:underline">{sub.contest_title}</Link>
                    </div>
                )}
            </td>
            <td className="px-5 py-3.5 font-mono text-xs text-[#4C4C4C]">{sub.language_code}</td>
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-2">
                    <VerdictBadge verdict={sub.verdict} label={sub.verdict_label} />
                    <span className={`font-mono text-xs font-semibold tabular-kpi ${scoreTone}`}>{sub.score}</span>
                </div>
            </td>
            <td className="px-5 py-3.5 text-right font-mono text-xs tabular-kpi">
                <div className="text-[#141416]">{formatMs(sub.max_time_ms)}, {formatKb(sub.max_memory_kb)}</div>
                {sub.compile_time_ms != null && (
                    <div className="mt-0.5 text-[11px] text-[#767A82]">Compile {formatMs(sub.compile_time_ms)}</div>
                )}
            </td>
        </tr>
    );
}

export default function Index({ submissions, filters }: { submissions: PaginatedData<SubmissionRow>; filters: SubmissionFilters }) {
    return (
        <AppLayout>
            <Head title="Daftar Submissions" />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <PageHeader title="Riwayat Submissions" subtitle="Evaluasi solusi kode dari seluruh peserta secara langsung." />
                <SubmissionFilterBar filters={filters} />

                {submissions.data.length === 0 ? (
                    <EmptyStateCard icon="clipboard-task" title="Belum ada submission" reason="Belum ada pengiriman kode yang sesuai dengan filter Anda." actionLabel="Buka Arsip Soal" actionHref="/problems" />
                ) : (
                    <SurfaceCard padding="none" className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#EAECEF] text-left text-sm">
                            <thead className="bg-[#F6F7F9] text-xs font-medium uppercase tracking-wider text-[#767A82]">
                                <tr>
                                    <th className="px-5 py-3.5">Waktu, ID</th>
                                    <th className="px-5 py-3.5">Peserta</th>
                                    <th className="px-5 py-3.5">Soal</th>
                                    <th className="px-5 py-3.5">Bahasa</th>
                                    <th className="px-5 py-3.5">Verdict, Skor</th>
                                    <th className="px-5 py-3.5 text-right">Eksekusi &amp; Compile</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EAECEF]">
                                {submissions.data.map((sub) => <SubmissionTableRow key={sub.id} sub={sub} />)}
                            </tbody>
                        </table>
                    </SurfaceCard>
                )}
                <Pagination links={submissions.links} />
            </div>
        </AppLayout>
    );
}
