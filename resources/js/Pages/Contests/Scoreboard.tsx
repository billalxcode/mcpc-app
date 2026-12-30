import { Head, Link, router } from '@inertiajs/react';
import { useEffect } from 'react';
import AppLayout from '@/Layouts/AppLayout';

interface ScoreboardProblem {
    id: number;
    label: string;
    title: string;
    slug: string;
}

interface ScoreboardCell {
    solved: boolean;
    attempts: number;
    wrong_attempts: number;
    ac_minutes: number | null;
    score: number;
}

interface ScoreboardRow {
    rank: number;
    user_id: number;
    username: string;
    name: string;
    institution: string | null;
    is_majalengka_verified: boolean;
    solved_count: number;
    total_penalty: number;
    total_score: number;
    cells: Record<string, ScoreboardCell>;
}

export default function Scoreboard({
    contest,
    region,
    scoreboard,
}: {
    contest: {
        id: number;
        slug: string;
        title: string;
        type: 'icpc' | 'ioi';
    };
    region: 'all' | 'majalengka';
    scoreboard: {
        is_frozen: boolean;
        problems: ScoreboardProblem[];
        rows: ScoreboardRow[];
    };
}) {
    useEffect(() => {
        if (!window.Echo) {
            return;
        }

        const channelName = `contests.${contest.id}.scoreboard`;
        const channel = window.Echo.channel(channelName);

        channel.listen('SubmissionJudged', () => {
            router.reload({ only: ['scoreboard'] });
        });

        return () => {
            window.Echo?.leave(channelName);
        };
    }, [contest.id]);

    const switchRegion = (nextRegion: 'all' | 'majalengka') => {
        router.get(
            `/contests/${contest.slug}/scoreboard`,
            { region: nextRegion },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AppLayout>
            <Head title={`Scoreboard - ${contest.title}`} />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href={`/contests/${contest.slug}`}
                            className="text-xs font-medium text-blue-600 hover:underline"
                        >
                            &larr; Kembali ke Kontes
                        </Link>
                        <h1 className="mt-1 text-xl font-bold text-slate-900">
                            Scoreboard: {contest.title}
                        </h1>
                    </div>

                    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => switchRegion('all')}
                            className={`rounded-md px-3 py-1.5 ${
                                region === 'all'
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Semua Peserta
                        </button>
                        <button
                            type="button"
                            onClick={() => switchRegion('majalengka')}
                            className={`rounded-md px-3 py-1.5 ${
                                region === 'majalengka'
                                    ? 'bg-emerald-600 text-white'
                                    : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Majalengka Regional
                        </button>
                    </div>
                </div>

                {scoreboard.is_frozen && (
                    <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
                        Scoreboard sedang dalam masa <strong>Freeze</strong>{' '}
                        menjelang akhir kontes.
                    </div>
                )}

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-3 w-14 text-center">
                                    #
                                </th>
                                <th className="px-4 py-3">Peserta</th>
                                {contest.type === 'icpc' ? (
                                    <>
                                        <th className="px-3 py-3 text-center">
                                            AC
                                        </th>
                                        <th className="px-3 py-3 text-center">
                                            Penalty
                                        </th>
                                    </>
                                ) : (
                                    <th className="px-3 py-3 text-center">
                                        Total
                                    </th>
                                )}
                                {scoreboard.problems.map((p) => (
                                    <th
                                        key={p.id}
                                        className="px-3 py-3 text-center font-mono"
                                    >
                                        {p.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {scoreboard.rows.map((row) => (
                                <tr key={row.user_id}>
                                    <td className="px-4 py-3 text-center font-mono font-bold text-slate-700">
                                        {row.rank}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1.5">
                                            <Link
                                                href={`/users/${row.username}`}
                                                className="font-semibold text-slate-900 hover:text-blue-600 hover:underline"
                                            >
                                                {row.username}
                                            </Link>
                                            {row.is_majalengka_verified && (
                                                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                    MJL
                                                </span>
                                            )}
                                        </div>
                                        {row.institution && (
                                            <div className="text-xs text-slate-500">
                                                {row.institution}
                                            </div>
                                        )}
                                    </td>

                                    {contest.type === 'icpc' ? (
                                        <>
                                            <td className="px-3 py-3 text-center font-mono font-bold text-slate-900">
                                                {row.solved_count}
                                            </td>
                                            <td className="px-3 py-3 text-center font-mono text-xs text-slate-600">
                                                {row.total_penalty}
                                            </td>
                                        </>
                                    ) : (
                                        <td className="px-3 py-3 text-center font-mono font-bold text-slate-900">
                                            {row.total_score}
                                        </td>
                                    )}

                                    {scoreboard.problems.map((p) => {
                                        const cell = row.cells[p.label];

                                        if (!cell || cell.attempts === 0) {
                                            return (
                                                <td
                                                    key={p.id}
                                                    className="px-3 py-3 text-center font-mono text-xs text-slate-300"
                                                >
                                                    &mdash;
                                                </td>
                                            );
                                        }

                                        if (contest.type === 'icpc') {
                                            return (
                                                <td
                                                    key={p.id}
                                                    className={`px-3 py-3 text-center font-mono text-xs ${
                                                        cell.solved
                                                            ? 'bg-emerald-50 font-semibold text-emerald-700'
                                                            : 'bg-red-50 text-red-700'
                                                    }`}
                                                >
                                                    {cell.solved
                                                        ? `+${cell.wrong_attempts > 0 ? cell.wrong_attempts : ''} (${cell.ac_minutes})`
                                                        : `-${cell.wrong_attempts}`}
                                                </td>
                                            );
                                        }

                                        return (
                                            <td
                                                key={p.id}
                                                className={`px-3 py-3 text-center font-mono text-xs ${
                                                    cell.score >= 100
                                                        ? 'bg-emerald-50 font-semibold text-emerald-700'
                                                        : cell.score > 0
                                                          ? 'bg-amber-50 font-semibold text-amber-700'
                                                          : 'bg-red-50 text-red-700'
                                                }`}
                                            >
                                                {cell.score}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                            {scoreboard.rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={
                                            scoreboard.problems.length + 4
                                        }
                                        className="px-4 py-8 text-center text-slate-500"
                                    >
                                        Belum ada peserta pada kategori ini.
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
