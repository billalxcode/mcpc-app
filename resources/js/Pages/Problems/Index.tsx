import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';

interface ProblemItem {
    id: number;
    slug: string;
    title: string;
    scoring_type: 'icpc' | 'ioi';
    difficulty: 'easy' | 'medium' | 'hard';
    tags: string[];
    time_limit_ms: number;
    memory_limit_kb: number;
    solved: boolean;
}

const DIFFICULTY_STYLES: Record<string, string> = {
    easy: 'bg-emerald-50 text-emerald-700',
    medium: 'bg-amber-50 text-amber-700',
    hard: 'bg-rose-50 text-rose-700',
};

export default function Index({
    problems,
    filters,
}: {
    problems: ProblemItem[];
    filters: { search: string; scoring_type: string; difficulty: string };
}) {
    const [search, setSearch] = useState(filters.search);
    const [scoringType, setScoringType] = useState(filters.scoring_type);
    const [difficulty, setDifficulty] = useState(filters.difficulty);

    const applyFilters = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/problems',
            { search, scoring_type: scoringType, difficulty },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AppLayout>
            <Head title="Arsip Soal" />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Arsip Soal (Problem Archive)
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Latihan soal pemrograman kompetitif mode ICPC dan
                            IOI/OSN.
                        </p>
                    </div>

                    <form
                        onSubmit={applyFilters}
                        className="flex flex-wrap gap-2"
                    >
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul soal..."
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-blue-600 focus:outline-none"
                        />
                        <select
                            value={difficulty}
                            onChange={(e) => setDifficulty(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                        >
                            <option value="">Semua Kesulitan</option>
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>
                        <select
                            value={scoringType}
                            onChange={(e) => setScoringType(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                        >
                            <option value="">Semua Mode</option>
                            <option value="icpc">ICPC</option>
                            <option value="ioi">IOI (Subtask)</option>
                        </select>
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
                        >
                            Filter
                        </button>
                    </form>
                </div>

                <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="w-12 px-4 py-3">Status</th>
                                <th className="px-4 py-3">Soal</th>
                                <th className="px-4 py-3">Kesulitan</th>
                                <th className="px-4 py-3">Mode</th>
                                <th className="px-4 py-3">Batasan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {problems.map((problem) => (
                                <tr
                                    key={problem.id}
                                    className="hover:bg-slate-50/70"
                                >
                                    <td className="px-4 py-3 text-center">
                                        {problem.solved ? (
                                            <span
                                                title="Accepted"
                                                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700"
                                            >
                                                &#10003;
                                            </span>
                                        ) : (
                                            <span className="text-slate-300">
                                                &mdash;
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link
                                            href={`/problems/${problem.slug}`}
                                            className="font-semibold text-blue-700 hover:underline"
                                        >
                                            {problem.title}
                                        </Link>
                                        {problem.tags.length > 0 && (
                                            <div className="mt-1 flex flex-wrap gap-1">
                                                {problem.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold capitalize ${
                                                DIFFICULTY_STYLES[
                                                    problem.difficulty
                                                ] ?? DIFFICULTY_STYLES.easy
                                            }`}
                                        >
                                            {problem.difficulty}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs uppercase">
                                        <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                                            {problem.scoring_type}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600">
                                        {problem.time_limit_ms} ms /{' '}
                                        {Math.round(
                                            problem.memory_limit_kb / 1024,
                                        )}{' '}
                                        MB
                                    </td>
                                </tr>
                            ))}
                            {problems.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-8 text-center text-slate-500"
                                    >
                                        Belum ada soal publik yang sesuai.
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
