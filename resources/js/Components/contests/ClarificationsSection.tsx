import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import type { ClarificationRow, ContestProblemRow } from '@/types/contest';

function ClarificationAnswerForm({
    contestSlug,
    clarificationId,
}: {
    contestSlug: string;
    clarificationId: number;
}) {
    const form = useForm({ answer: '', is_public: true });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(`/contests/${contestSlug}/clarifications/${clarificationId}`, { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="mt-3 flex flex-wrap gap-2">
            <input type="text" value={form.data.answer} onChange={(e) => form.setData('answer', e.target.value)} placeholder="Jawaban juri..." required className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs" />
            <label className="flex items-center gap-1 text-xs text-slate-600">
                <input type="checkbox" checked={form.data.is_public} onChange={(e) => form.setData('is_public', e.target.checked)} /> Publik
            </label>
            <button type="submit" className="rounded bg-blue-600 px-3 py-1 text-xs font-semibold text-white">Jawab</button>
        </form>
    );
}

function AskClarificationForm({
    contestSlug,
    problems,
}: {
    contestSlug: string;
    problems: ContestProblemRow[];
}) {
    const form = useForm({ problem_id: '', question: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/contests/${contestSlug}/clarifications`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="space-y-3 border-b border-slate-100 pb-4">
            <div className="grid gap-3 sm:grid-cols-3">
                <select value={form.data.problem_id} onChange={(e) => form.setData('problem_id', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                    <option value="">Umum / Teknis</option>
                    {problems.map((p) => <option key={p.id} value={p.id}>{p.label}. {p.title}</option>)}
                </select>
                <input type="text" value={form.data.question} onChange={(e) => form.setData('question', e.target.value)} placeholder="Tulis pertanyaan untuk juri..." required className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm sm:col-span-2" />
            </div>
            <button type="submit" className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">Kirim Klarifikasi</button>
        </form>
    );
}

export default function ClarificationsSection({
    contestSlug,
    problems,
    clarifications,
    isAuthenticated,
    isStaff,
}: {
    contestSlug: string;
    problems: ContestProblemRow[];
    clarifications: ClarificationRow[];
    isAuthenticated: boolean;
    isStaff: boolean;
}) {
    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">Klarifikasi ({clarifications.length})</h2>
            {isAuthenticated && <AskClarificationForm contestSlug={contestSlug} problems={problems} />}
            <div className="space-y-3">
                {clarifications.map((clar) => (
                    <div key={clar.id} className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                            <span><strong>{clar.username}</strong> &bull; {clar.problem_title ?? 'Umum'}</span>
                            {clar.is_public && <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">Publik</span>}
                        </div>
                        <p className="mt-1 font-medium text-slate-900">{clar.question}</p>
                        {clar.answer && <p className="mt-2 border-t border-slate-200 pt-2 text-slate-700"><strong>Juri:</strong> {clar.answer}</p>}
                        {isStaff && !clar.answer && <ClarificationAnswerForm contestSlug={contestSlug} clarificationId={clar.id} />}
                    </div>
                ))}
            </div>
        </div>
    );
}
