import { Head, Link } from '@inertiajs/react';
import VerdictBadge from '@/Components/VerdictBadge';
import AppLayout from '@/Layouts/AppLayout';

interface ProfileInfo {
    name: string;
    username: string;
    institution: string | null;
    city: string | null;
    is_majalengka_verified: boolean;
    solved_count: number;
    total_submissions: number;
}

interface SolvedProblem {
    slug: string;
    title: string;
    scoring_type: string;
}

interface RecentSubmission {
    id: number;
    problem_slug: string;
    problem_title: string;
    language_code: string;
    verdict: string;
    verdict_label: string;
    score: number;
    created_at: string | null;
}

export default function Show({
    profile,
    solvedProblems,
    recentSubmissions,
}: {
    profile: ProfileInfo;
    solvedProblems: SolvedProblem[];
    recentSubmissions: RecentSubmission[];
}) {
    return (
        <AppLayout>
            <Head title={`@${profile.username}`} />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold text-slate-900">
                                {profile.name}
                            </h1>
                            {profile.is_majalengka_verified && (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                    Majalengka Regional
                                </span>
                            )}
                        </div>
                        <p className="mt-1 font-mono text-sm text-slate-500">
                            @{profile.username}
                        </p>
                        <p className="mt-2 text-sm text-slate-600">
                            {profile.institution ?? 'Independen'}
                            {profile.city ? ` • ${profile.city}` : ''}
                        </p>
                    </div>

                    <div className="flex gap-6 text-right font-mono">
                        <div>
                            <div className="text-xs text-slate-400">
                                Soal Solved
                            </div>
                            <div className="text-2xl font-bold text-emerald-700">
                                {profile.solved_count}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-400">
                                Total Submit
                            </div>
                            <div className="text-2xl font-bold text-slate-800">
                                {profile.total_submissions}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="text-base font-bold text-slate-900">
                        Soal yang Diselesaikan ({solvedProblems.length})
                    </h2>
                    <div className="mt-4 flex flex-wrap gap-2">
                        {solvedProblems.map((p) => (
                            <Link
                                key={p.slug}
                                href={`/problems/${p.slug}`}
                                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                            >
                                {p.title}
                            </Link>
                        ))}
                        {solvedProblems.length === 0 && (
                            <p className="text-sm text-slate-500">
                                Belum ada soal yang diselesaikan.
                            </p>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
                        <h2 className="text-sm font-bold text-slate-900">
                            Aktivitas Submission Terakhir
                        </h2>
                    </div>
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <tbody className="divide-y divide-slate-100">
                            {recentSubmissions.map((sub) => (
                                <tr key={sub.id}>
                                    <td className="px-5 py-2.5 font-mono text-xs">
                                        <Link
                                            href={`/submissions/${sub.id}`}
                                            className="text-blue-600 hover:underline"
                                        >
                                            #{sub.id}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <Link
                                            href={`/problems/${sub.problem_slug}`}
                                            className="font-medium text-slate-800 hover:text-blue-600"
                                        >
                                            {sub.problem_title}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                                        {sub.language_code}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <VerdictBadge
                                            verdict={sub.verdict}
                                            label={sub.verdict_label}
                                        />
                                    </td>
                                    <td className="px-5 py-2.5 text-right font-mono text-xs font-semibold text-slate-700">
                                        {sub.score}
                                    </td>
                                </tr>
                            ))}
                            {recentSubmissions.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-6 text-center text-slate-500"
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
