import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormCheckbox, FormInput, FormSelect } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import type { ClarificationRow, ContestProblemRow } from '@/types/contest';

function ClarificationAnswerForm({ contestSlug, clarificationId }: { contestSlug: string; clarificationId: number }) {
    const form = useForm({ answer: '', is_public: true });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.patch(`/contests/${contestSlug}/clarifications/${clarificationId}`, { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="mt-3 flex flex-wrap items-center gap-2.5">
            <FormInput type="text" value={form.data.answer} onChange={(e) => form.setData('answer', e.target.value)} placeholder="Jawaban juri..." required className="flex-1 !py-1.5 text-xs" />
            <FormCheckbox label="Publik" checked={form.data.is_public} onChange={(v) => form.setData('is_public', v)} />
            <Button type="submit" variant="obsidian" size="sm">Jawab</Button>
        </form>
    );
}

function AskClarificationForm({ contestSlug, problems }: { contestSlug: string; problems: ContestProblemRow[] }) {
    const form = useForm({ problem_id: '', question: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/contests/${contestSlug}/clarifications`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="space-y-3 border-b border-[#EAECEF] pb-4">
            <div className="grid gap-3 sm:grid-cols-3">
                <FormSelect value={form.data.problem_id} onChange={(e) => form.setData('problem_id', e.target.value)}>
                    <option value="">Umum / Teknis</option>
                    {problems.map((p) => <option key={p.id} value={p.id}>{p.label}. {p.title}</option>)}
                </FormSelect>
                <FormInput type="text" value={form.data.question} onChange={(e) => form.setData('question', e.target.value)} placeholder="Tulis pertanyaan untuk juri..." required className="sm:col-span-2" />
            </div>
            <Button type="submit" variant="obsidian" size="sm">Kirim Klarifikasi</Button>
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
        <SurfaceCard className="space-y-4">
            <h2 className="text-[17px] font-medium text-[#141416]">Klarifikasi ({clarifications.length})</h2>
            {isAuthenticated && <AskClarificationForm contestSlug={contestSlug} problems={problems} />}
            {clarifications.length === 0 ? (
                <p className="rounded-2xl bg-[#F6F7F9] px-4 py-6 text-center text-sm text-[#767A82]">
                    Belum ada pertanyaan klarifikasi pada kontes ini.
                </p>
            ) : (
                <div className="space-y-3">
                    {clarifications.map((clar) => (
                        <div key={clar.id} className="rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-4 text-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#767A82]">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-[#141416]">{clar.username}</span>
                                    <span>topik: {clar.problem_title ?? 'Umum'}</span>
                                </div>
                                {clar.is_public && <Pill tone="cobalt">Publik</Pill>}
                            </div>
                            <p className="mt-1.5 font-medium text-[#141416]">{clar.question}</p>
                            {clar.answer && <p className="mt-2.5 border-t border-[#EAECEF] pt-2.5 text-[#4C4C4C]"><strong>Juri:</strong> {clar.answer}</p>}
                            {isStaff && !clar.answer && <ClarificationAnswerForm contestSlug={contestSlug} clarificationId={clar.id} />}
                        </div>
                    ))}
                </div>
            )}
        </SurfaceCard>
    );
}
