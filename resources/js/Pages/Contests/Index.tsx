import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface ContestItem {
    id: number;
    slug: string;
    title: string;
    type: 'icpc' | 'ioi';
    status: 'upcoming' | 'running' | 'ended';
    start_at: string;
    end_at: string;
    participants_count: number;
}

const STATUS_BADGES: Record<string, { label: string; style: string }> = {
    running: {
        label: 'Sedang Berlangsung',
        style: 'bg-emerald-100 text-emerald-700',
    },
    upcoming: {
        label: 'Akan Datang',
        style: 'bg-blue-100 text-blue-700',
    },
    ended: {
        label: 'Selesai',
        style: 'bg-slate-100 text-slate-600',
    },
};

export default function Index({ contests }: { contests: ContestItem[] }) {
    return (
        <AppLayout>
            <Head title="Daftar Kontes" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        Kontes MCPC
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kompetisi pemrograman berkala dengan dukungan format
                        ICPC dan IOI/OSN.
                    </p>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {contests.map((contest) => {
                        const badge = STATUS_BADGES[contest.status];

                        return (
                            <div
                                key={contest.id}
                                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.style}`}
                                        >
                                            {badge.label}
                                        </span>
                                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold uppercase text-slate-700">
                                            {contest.type}
                                        </span>
                                    </div>
                                    <h2 className="mt-3 text-lg font-bold text-slate-900">
                                        <Link
                                            href={`/contests/${contest.slug}`}
                                            className="hover:text-blue-600"
                                        >
                                            {contest.title}
                                        </Link>
                                    </h2>
                                    <p className="mt-2 text-xs text-slate-500">
                                        Mulai:{' '}
                                        {new Date(
                                            contest.start_at,
                                        ).toLocaleString('id-ID')}{' '}
                                        &bull; {contest.participants_count}{' '}
                                        peserta
                                    </p>
                                </div>

                                <div className="mt-5 flex items-center gap-3">
                                    <Link
                                        href={`/contests/${contest.slug}`}
                                        className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                    >
                                        Buka Kontes
                                    </Link>
                                    <Link
                                        href={`/contests/${contest.slug}/scoreboard`}
                                        className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Scoreboard
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                    {contests.length === 0 && (
                        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                            Belum ada kontes yang dipublikasikan.
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
