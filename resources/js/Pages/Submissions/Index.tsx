import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import PageHeader from '@/Components/ui/PageHeader';
import Pagination from '@/Components/ui/Pagination';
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
        <form onSubmit={apply} className="flex flex-wrap gap-2">
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Filter username..." className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm" />
            <select value={verdict} onChange={(e) => setVerdict(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                <option value="">Semua Verdict</option>
                <option value="accepted">Accepted</option>
                <option value="wrong_answer">Wrong Answer</option>
                <option value="time_limit_exceeded">Time Limit Exceeded</option>
                <option value="runtime_error">Runtime Error</option>
                <option value="compilation_error">Compilation Error</option>
            </select>
            <button type="submit" className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800">Filter</button>
        </form>
    );
}

export default function Index({ submissions, filters }: { submissions: PaginatedData<SubmissionRow>; filters: { username: string; verdict: string } }) {
    return (
        <AppLayout>
            <Head title="Daftar Submissions" />
            <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
                <PageHeader title="Submissions Terbaru" subtitle="Riwayat pengiriman solusi dari seluruh peserta." actions={<SubmissionFilterForm filters={filters} />} />
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">Peserta</th>
                                <th className="px-4 py-3">Soal</th>
                                <th className="px-4 py-3">Bahasa</th>
                                <th className="px-4 py-3">Verdict</th>
                                <th className="px-4 py-3">Skor</th>
                                <th className="px-4 py-3">Waktu / Memori</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {submissions.data.map((sub) => (
                                <tr key={sub.id}>
                                    <td className="px-4 py-3 font-mono text-xs"><Link href={`/submissions/${sub.id}`} className="font-semibold text-blue-600 hover:underline">#{sub.id}</Link></td>
                                    <td className="px-4 py-3">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Link href={`/users/${sub.username}`} className="font-medium text-slate-800 hover:text-blue-600 hover:underline">{sub.username}</Link>
                                            <MajalengkaBadge verified={sub.is_majalengka_verified} compact />
                                        </span>
                                    </td>
                                    <td className="px-4 py-3"><Link href={`/problems/${sub.problem_slug}`} className="text-slate-700 hover:text-blue-600 hover:underline">{sub.problem_title}</Link></td>
                                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{sub.language_code}</td>
                                    <td className="px-4 py-3"><VerdictBadge verdict={sub.verdict} label={sub.verdict_label} /></td>
                                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">{sub.score}</td>
                                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{formatMs(sub.max_time_ms)} / {formatKb(sub.max_memory_kb)}</td>
                                </tr>
                            ))}
                            {submissions.data.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Belum ada submission.</td></tr>}
                        </tbody>
                    </table>
                </div>
                <Pagination links={submissions.links} />
            </div>
        </AppLayout>
    );
}
