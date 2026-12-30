import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import PageHeader from '@/Components/ui/PageHeader';
import AppLayout from '@/Layouts/AppLayout';
import type { ProblemSummary } from '@/types/problem';
import { formatMb } from '@/utils/format';

const DIFFICULTY_STYLES: Record<string, string> = {
    easy: 'bg-emerald-50 text-emerald-700',
    medium: 'bg-amber-50 text-amber-700',
    hard: 'bg-rose-50 text-rose-700',
};

function ProblemFilterForm({ filters }: { filters: { search: string; scoring_type: string; difficulty: string } }) {
    const [search, setSearch] = useState(filters.search);
    const [scoringType, setScoringType] = useState(filters.scoring_type);
    const [difficulty, setDifficulty] = useState(filters.difficulty);

    const apply = (e: FormEvent) => {
        e.preventDefault();
        router.get('/problems', { search, scoring_type: scoringType, difficulty }, { preserveState: true, replace: true });
    };

    return (
        <form onSubmit={apply} className="flex flex-wrap gap-2">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari judul soal..." className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-blue-600 focus:outline-none" />
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                <option value="">Semua Kesulitan</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
            </select>
            <select value={scoringType} onChange={(e) => setScoringType(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                <option value="">Semua Mode</option>
                <option value="icpc">ICPC</option>
                <option value="ioi">IOI (Subtask)</option>
            </select>
            <button type="submit" className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800">Filter</button>
        </form>
    );
}

export default function Index({ problems, filters }: { problems: ProblemSummary[]; filters: { search: string; scoring_type: string; difficulty: string } }) {
    return (
        <AppLayout>
            <Head title="Arsip Soal" />
            <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
                <PageHeader title="Arsip Soal (Problem Archive)" subtitle="Latihan soal pemrograman kompetitif mode ICPC dan IOI/OSN." actions={<ProblemFilterForm filters={filters} />} />
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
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
                            {problems.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3 text-center">
                                        {p.solved ? <span title="Accepted" className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">&#10003;</span> : <span className="text-slate-300">&mdash;</span>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link href={`/problems/${p.slug}`} className="font-semibold text-blue-700 hover:underline">{p.title}</Link>
                                        {p.tags.length > 0 && (
                                            <div className="mt-1 flex flex-wrap gap-1">
                                                {p.tags.map((tag) => <span key={tag} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">{tag}</span>)}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3"><span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold capitalize ${DIFFICULTY_STYLES[p.difficulty] ?? DIFFICULTY_STYLES.easy}`}>{p.difficulty}</span></td>
                                    <td className="px-4 py-3 font-mono text-xs uppercase"><span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">{p.scoring_type}</span></td>
                                    <td className="px-4 py-3 text-xs text-slate-600">{p.time_limit_ms} ms / {formatMb(p.memory_limit_kb)}</td>
                                </tr>
                            ))}
                            {problems.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Belum ada soal publik yang sesuai.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
