import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import MarkdownRenderer from '@/Components/MarkdownRenderer';
import AppLayout from '@/Layouts/AppLayout';
import type { SharedPageProps } from '@/types';

interface ContestInfo {
    id: number;
    slug: string;
    title: string;
    description_md: string;
    type: 'icpc' | 'ioi';
    status: 'upcoming' | 'running' | 'ended';
    start_at: string;
    end_at: string;
    freeze_at: string | null;
    is_registered: boolean;
    can_see_problems: boolean;
    virtual_ends_at?: string | null;
}

interface ContestProblemRow {
    id: number;
    label: string;
    title: string;
    slug: string;
    time_limit_ms: number;
    memory_limit_kb: number;
}

interface ClarificationRow {
    id: number;
    problem_title: string | null;
    username: string;
    question: string;
    answer: string | null;
    is_public: boolean;
    created_at: string | null;
}

export default function Show({
    contest,
    problems,
    clarifications,
}: {
    contest: ContestInfo;
    problems: ContestProblemRow[];
    clarifications: ClarificationRow[];
}) {
    const { auth } = usePage<SharedPageProps>().props;
    const isStaff =
        auth.user?.role === 'admin' || auth.user?.role === 'setter';

    const clarForm = useForm({
        problem_id: '',
        question: '',
    });

    const [countdown, setCountdown] = useState('');

    useEffect(() => {
        const updateTimer = () => {
            const now = Date.now();
            const start = new Date(contest.start_at).getTime();
            const end = new Date(contest.end_at).getTime();
            const target = now < start ? start : now < end ? end : null;

            if (target === null) {
                setCountdown('Kontes telah berakhir');
                return;
            }

            const diffSec = Math.max(0, Math.floor((target - now) / 1000));
            const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
            const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(
                2,
                '0',
            );
            const secs = String(diffSec % 60).padStart(2, '0');
            const prefix = now < start ? 'Mulai dalam' : 'Sisa waktu';
            setCountdown(`${prefix}: ${hrs}:${mins}:${secs}`);
        };

        updateTimer();
        const timer = setInterval(updateTimer, 1000);
        return () => clearInterval(timer);
    }, [contest.start_at, contest.end_at]);

    const register = () => {
        router.post(`/contests/${contest.slug}/register`);
    };

    const startVirtual = () => {
        router.post(`/contests/${contest.slug}/virtual`);
    };

    const submitClarification = (e: FormEvent) => {
        e.preventDefault();
        clarForm.post(`/contests/${contest.slug}/clarifications`, {
            preserveScroll: true,
            onSuccess: () => clarForm.reset(),
        });
    };

    return (
        <AppLayout>
            <Head title={contest.title} />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold uppercase text-slate-700">
                                    {contest.type}
                                </span>
                                <span className="text-xs font-medium uppercase text-slate-500">
                                    {contest.status}
                                </span>
                            </div>
                            <h1 className="mt-2 text-2xl font-bold text-slate-900">
                                {contest.title}
                            </h1>
                            <p className="mt-1 text-xs text-slate-500">
                                {new Date(contest.start_at).toLocaleString(
                                    'id-ID',
                                )}{' '}
                                &mdash;{' '}
                                {new Date(contest.end_at).toLocaleString(
                                    'id-ID',
                                )}
                            </p>
                            {countdown && (
                                <p className="mt-2 inline-block rounded bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-white">
                                    {countdown}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <Link
                                href={`/contests/${contest.slug}/scoreboard`}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Live Scoreboard
                            </Link>
                            {auth.user &&
                                contest.status === 'ended' &&
                                !contest.virtual_ends_at && (
                                    <button
                                        type="button"
                                        onClick={startVirtual}
                                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                                    >
                                        Mulai Virtual Contest
                                    </button>
                                )}
                            {contest.virtual_ends_at && (
                                <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700">
                                    Virtual aktif s.d.{' '}
                                    {new Date(
                                        contest.virtual_ends_at,
                                    ).toLocaleTimeString('id-ID')}
                                </span>
                            )}
                            {auth.user &&
                                contest.status !== 'ended' &&
                                !contest.is_registered && (
                                    <button
                                        type="button"
                                        onClick={register}
                                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                                    >
                                        Daftar Kontes
                                    </button>
                                )}
                            {contest.is_registered && (
                                <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                                    Terdaftar
                                </span>
                            )}
                        </div>
                    </div>

                    {contest.description_md && (
                        <div className="mt-5 border-t border-slate-100 pt-4">
                            <MarkdownRenderer content={contest.description_md} />
                        </div>
                    )}
                </div>

                {contest.can_see_problems ? (
                    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
                            <h2 className="text-sm font-bold text-slate-900">
                                Daftar Soal Kontes
                            </h2>
                        </div>
                        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                            <tbody className="divide-y divide-slate-100">
                                {problems.map((p) => (
                                    <tr key={p.id}>
                                        <td className="w-16 px-6 py-3 font-mono font-bold text-slate-700">
                                            {p.label}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Link
                                                href={`/contests/${contest.slug}/problems/${p.label}`}
                                                className="font-semibold text-blue-700 hover:underline"
                                            >
                                                {p.title}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-3 text-right font-mono text-xs text-slate-500">
                                            {p.time_limit_ms} ms /{' '}
                                            {Math.round(
                                                p.memory_limit_kb / 1024,
                                            )}{' '}
                                            MB
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                        Soal kontes akan terbuka otomatis saat kontes dimulai.
                    </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                    <h2 className="text-base font-bold text-slate-900">
                        Klarifikasi ({clarifications.length})
                    </h2>

                    {auth.user && (
                        <form
                            onSubmit={submitClarification}
                            className="space-y-3 border-b border-slate-100 pb-4"
                        >
                            <div className="grid gap-3 sm:grid-cols-3">
                                <select
                                    value={clarForm.data.problem_id}
                                    onChange={(e) =>
                                        clarForm.setData(
                                            'problem_id',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                >
                                    <option value="">Umum / Teknis</option>
                                    {problems.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.label}. {p.title}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    value={clarForm.data.question}
                                    onChange={(e) =>
                                        clarForm.setData(
                                            'question',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Tulis pertanyaan untuk juri..."
                                    required
                                    className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                            >
                                Kirim Klarifikasi
                            </button>
                        </form>
                    )}

                    <div className="space-y-3">
                        {clarifications.map((clar) => (
                            <div
                                key={clar.id}
                                className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm"
                            >
                                <div className="flex items-center justify-between text-xs text-slate-500">
                                    <span>
                                        <strong>{clar.username}</strong> &bull;{' '}
                                        {clar.problem_title ?? 'Umum'}
                                    </span>
                                    {clar.is_public && (
                                        <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                                            Publik
                                        </span>
                                    )}
                                </div>
                                <p className="mt-1 font-medium text-slate-900">
                                    {clar.question}
                                </p>
                                {clar.answer && (
                                    <p className="mt-2 border-t border-slate-200 pt-2 text-slate-700">
                                        <strong>Juri:</strong> {clar.answer}
                                    </p>
                                )}
                                {isStaff && !clar.answer && (
                                    <ClarificationAnswerForm
                                        contestSlug={contest.slug}
                                        clarificationId={clar.id}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function ClarificationAnswerForm({
    contestSlug,
    clarificationId,
}: {
    contestSlug: string;
    clarificationId: number;
}) {
    const form = useForm({
        answer: '',
        is_public: true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(`/contests/${contestSlug}/clarifications/${clarificationId}`, {
            preserveScroll: true,
        });
    };

    return (
        <form onSubmit={submit} className="mt-3 flex flex-wrap gap-2">
            <input
                type="text"
                value={form.data.answer}
                onChange={(e) => form.setData('answer', e.target.value)}
                placeholder="Jawaban juri..."
                required
                className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
            />
            <label className="flex items-center gap-1 text-xs text-slate-600">
                <input
                    type="checkbox"
                    checked={form.data.is_public}
                    onChange={(e) =>
                        form.setData('is_public', e.target.checked)
                    }
                />
                Publik
            </label>
            <button
                type="submit"
                className="rounded bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
            >
                Jawab
            </button>
        </form>
    );
}
