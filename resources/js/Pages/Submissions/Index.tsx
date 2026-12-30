import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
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

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedSubmissions {
    data: SubmissionRow[];
    links: PaginationLink[];
}

export default function Index({
    submissions,
    filters,
}: {
    submissions: PaginatedSubmissions;
    filters: { username: string; verdict: string };
}) {
    const [username, setUsername] = useState(filters.username);
    const [verdict, setVerdict] = useState(filters.verdict);

    const applyFilters = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/submissions',
            { username, verdict },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AppLayout>
            <Head title="Daftar Submissions" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Submissions Terbaru
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Riwayat pengiriman solusi dari seluruh peserta.
                        </p>
                    </div>

                    <form
                        onSubmit={applyFilters}
                        className="flex flex-wrap gap-2"
                    >
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Filter username..."
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                        />
                        <select
                            value={verdict}
                            onChange={(e) => setVerdict(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                        >
                            <option value="">Semua Verdict</option>
                            <option value="accepted">Accepted</option>
                            <option value="wrong_answer">Wrong Answer</option>
                            <option value="time_limit_exceeded">
                                Time Limit Exceeded
                            </option>
                            <option value="runtime_error">Runtime Error</option>
                            <option value="compilation_error">
                                Compilation Error
                            </option>
                        </select>
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
                        >
                            Filter
                        </button>
                    </form>
                </div>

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
                            {submissions.data.length === 0 && (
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

                {submissions.links.length > 3 && (
                    <div className="flex flex-wrap gap-1.5">
                        {submissions.links.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    preserveState
                                    className={`rounded-md border px-3 py-1 text-xs font-medium ${
                                        link.active
                                            ? 'border-blue-600 bg-blue-600 text-white'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                    }`}
                                >
                                    {link.label
                                        .replace('&laquo;', '«')
                                        .replace('&raquo;', '»')}
                                </Link>
                            ) : (
                                <span
                                    key={idx}
                                    className="rounded-md border border-slate-100 px-3 py-1 text-xs text-slate-300"
                                >
                                    {link.label
                                        .replace('&laquo;', '«')
                                        .replace('&raquo;', '»')}
                                </span>
                            ),
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
