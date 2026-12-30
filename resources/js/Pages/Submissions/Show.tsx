import { Head, Link, router } from '@inertiajs/react';
import { useEffect } from 'react';
import VerdictBadge from '@/Components/VerdictBadge';
import AppLayout from '@/Layouts/AppLayout';

interface TestCaseResult {
    id: number;
    order: number;
    subtask_name: string | null;
    verdict: string;
    verdict_label: string;
    time_ms: number | null;
    memory_kb: number | null;
}

interface SubmissionDetail {
    id: number;
    user_id: number;
    username: string;
    is_majalengka_verified: boolean;
    problem_slug: string;
    problem_title: string;
    scoring_type: 'icpc' | 'ioi';
    language_code: string;
    verdict: string;
    verdict_label: string;
    score: number;
    max_time_ms: number | null;
    max_memory_kb: number | null;
    compile_output: string | null;
    source_code: string | null;
    can_view_source: boolean;
    judged_at: string | null;
    created_at: string | null;
    results: TestCaseResult[];
}

export default function Show({ submission }: { submission: SubmissionDetail }) {
    const isPending =
        submission.verdict === 'pending' || submission.verdict === 'judging';

    useEffect(() => {
        if (!isPending || !window.Echo) {
            return;
        }

        const channelName = `submissions.${submission.id}`;
        const channel = window.Echo.private(channelName);

        channel.listen('SubmissionJudged', () => {
            router.reload({ only: ['submission'] });
        });

        return () => {
            window.Echo?.leave(channelName);
        };
    }, [submission.id, isPending]);

    return (
        <AppLayout>
            <Head title={`Submission #${submission.id}`} />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="font-mono text-xl font-bold text-slate-900">
                                Submission #{submission.id}
                            </h1>
                            <VerdictBadge
                                verdict={submission.verdict}
                                label={submission.verdict_label}
                            />
                        </div>
                        <p className="mt-1 text-sm text-slate-600">
                            Soal:{' '}
                            <Link
                                href={`/problems/${submission.problem_slug}`}
                                className="font-semibold text-blue-600 hover:underline"
                            >
                                {submission.problem_title}
                            </Link>{' '}
                            &bull; Oleh <strong>{submission.username}</strong>{' '}
                            &bull; Bahasa{' '}
                            <span className="font-mono">
                                {submission.language_code}
                            </span>
                        </p>
                    </div>

                    <div className="flex gap-6 text-right font-mono text-sm">
                        <div>
                            <div className="text-xs text-slate-400">Skor</div>
                            <div className="text-lg font-bold text-slate-900">
                                {submission.score}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-400">
                                Max Time
                            </div>
                            <div className="font-semibold text-slate-800">
                                {submission.max_time_ms !== null
                                    ? `${submission.max_time_ms} ms`
                                    : '-'}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-400">
                                Max Memory
                            </div>
                            <div className="font-semibold text-slate-800">
                                {submission.max_memory_kb !== null
                                    ? `${submission.max_memory_kb} KB`
                                    : '-'}
                            </div>
                        </div>
                    </div>
                </div>

                {submission.compile_output && (
                    <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">
                        <h2 className="text-sm font-bold text-yellow-900">
                            Output Kompilasi
                        </h2>
                        <pre className="mt-2 overflow-x-auto font-mono text-xs text-yellow-900">
                            {submission.compile_output}
                        </pre>
                    </div>
                )}

                {submission.results.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Test Case</th>
                                    {submission.scoring_type === 'ioi' && (
                                        <th className="px-4 py-3">Subtask</th>
                                    )}
                                    <th className="px-4 py-3">Verdict</th>
                                    <th className="px-4 py-3">Waktu</th>
                                    <th className="px-4 py-3">Memori</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {submission.results.map((res) => (
                                    <tr key={res.id}>
                                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                                            #{res.order}
                                        </td>
                                        {submission.scoring_type === 'ioi' && (
                                            <td className="px-4 py-2.5 text-xs text-slate-600">
                                                {res.subtask_name ?? '-'}
                                            </td>
                                        )}
                                        <td className="px-4 py-2.5">
                                            <VerdictBadge
                                                verdict={res.verdict}
                                                label={res.verdict_label}
                                            />
                                        </td>
                                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                                            {res.time_ms !== null
                                                ? `${res.time_ms} ms`
                                                : '-'}
                                        </td>
                                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                                            {res.memory_kb !== null
                                                ? `${res.memory_kb} KB`
                                                : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {submission.can_view_source && submission.source_code && (
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="text-sm font-bold text-slate-900">
                            Kode Sumber
                        </h2>
                        <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-slate-100">
                            {submission.source_code}
                        </pre>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
