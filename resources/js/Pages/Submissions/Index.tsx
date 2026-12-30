import { Head, Link } from '@inertiajs/react';
import VerdictBadge from '@/Components/VerdictBadge';
import AppLayout from '@/Layouts/AppLayout';

interface SubmissionRow {
    id: number;
    username: string;
    is_majalengka_verified: boolean;
    problem_slug: string;
    problem_title: string;
    language_code: string;
    verdict: string;
    verdict_label: string;
    score: number;
    max_time_ms: number | null;
    max_memory_kb: number | null;
    created_at: string | null;
}

export default function Index({
    submissions,
}: {
    submissions: SubmissionRow[];
}) {
    return (
        <AppLayout>
            <Head title="Daftar Submissions" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        Submissions Terbaru
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Riwayat pengiriman solusi dari seluruh peserta.
                    </p>
                </div>

                <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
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
                            {submissions.map((sub) => (
                                <tr key={sub.id}>
                                    <td className="px-4 py-3 font-mono text-xs">
                                        <Link
                                            href={`/submissions/${sub.id}`}
                                            className="font-semibold text-blue-600 hover:underline"
                                        >
                                            #{sub.id}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link
                                            href={`/users/${sub.username}`}
                                            className="font-medium text-slate-800 hover:text-blue-600 hover:underline"
                                        >
                                            {sub.username}
                                        </Link>
                                        {sub.is_majalengka_verified && (
                                            <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                MJL
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link
                                            href={`/problems/${sub.problem_slug}`}
                                            className="text-slate-700 hover:text-blue-600 hover:underline"
                                        >
                                            {sub.problem_title}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                                        {sub.language_code}
                                    </td>
                                    <td className="px-4 py-3">
                                        <VerdictBadge
                                            verdict={sub.verdict}
                                            label={sub.verdict_label}
                                        />
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                                        {sub.score}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                                        {sub.max_time_ms !== null
                                            ? `${sub.max_time_ms} ms`
                                            : '-'}{' '}
                                        /{' '}
                                        {sub.max_memory_kb !== null
                                            ? `${sub.max_memory_kb} KB`
                                            : '-'}
                                    </td>
                                </tr>
                            ))}
                            {submissions.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-8 text-center text-slate-500"
                                    >
                                        Belum ada submission.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
