import { router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export interface AttachedProblem {
    id: number;
    problem_id: number;
    label: string;
    order: number;
    title: string;
    slug: string;
}

export interface AvailableProblem {
    id: number;
    slug: string;
    title: string;
    scoring_type: string;
}

export default function ContestProblemsCard({
    contestId,
    problems,
    availableProblems,
}: {
    contestId: number;
    problems: AttachedProblem[];
    availableProblems: AvailableProblem[];
}) {
    const form = useForm({ problem_id: availableProblems[0]?.id ? String(availableProblems[0].id) : '', label: 'A' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/contests/${contestId}/problems`, { preserveScroll: true });
    };

    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Daftar Soal Kontes ({problems.length})</h2>
            <div className="divide-y divide-slate-100 text-sm">
                {problems.map((cp) => (
                    <div key={cp.id} className="flex items-center justify-between py-2">
                        <div>
                            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded bg-slate-100 font-mono text-xs font-bold">{cp.label}</span>
                            <span className="font-medium text-slate-900">{cp.title}</span>
                        </div>
                        <button type="button" onClick={() => router.delete(`/admin/contests/${contestId}/problems/${cp.id}`, { preserveScroll: true })} className="text-xs text-red-600 hover:underline">Lepas</button>
                    </div>
                ))}
            </div>
            {availableProblems.length > 0 && (
                <form onSubmit={submit} className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    <input type="text" value={form.data.label} onChange={(e) => form.setData('label', e.target.value)} placeholder="Label (A)" required className="w-20 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm uppercase" />
                    <select value={form.data.problem_id} onChange={(e) => form.setData('problem_id', e.target.value)} className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                        {availableProblems.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.scoring_type.toUpperCase()})</option>)}
                    </select>
                    <button type="submit" className="rounded-lg bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800">Tambahkan Soal</button>
                </form>
            )}
        </div>
    );
}
