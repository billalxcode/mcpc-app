import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import Button from '@/Components/atoms/Button';
import { FormInput, FormSelect } from '@/Components/atoms/FormControls';
import Pill from '@/Components/atoms/Pill';

export interface AdminPrerequisite {
    id: number;
    required_item_id: number;
    required_title: string;
    min_score: number | null;
}

export interface CourseStepOption {
    id: number;
    title: string;
    chapterTitle: string;
}

export default function ItemPrerequisitePanel({
    courseId,
    itemId,
    prerequisites,
    availableSteps,
}: {
    courseId: number;
    itemId: number;
    prerequisites: readonly AdminPrerequisite[];
    availableSteps: readonly CourseStepOption[];
}) {
    const candidates = availableSteps.filter((s) => s.id !== itemId);
    const [requiredId, setRequiredId] = useState(candidates[0]?.id ? String(candidates[0].id) : '');
    const [minScore, setMinScore] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!requiredId) {
            return;
        }
        setBusy(true);
        router.post(
            `/admin/courses/${courseId}/items/${itemId}/prerequisites`,
            { required_item_id: Number(requiredId), min_score: minScore ? Number(minScore) : null },
            {
                preserveScroll: true,
                onSuccess: () => setMinScore(''),
                onFinish: () => setBusy(false),
            },
        );
    };

    return (
        <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#141416]">Prasyarat Step ({prerequisites.length})</div>
            {prerequisites.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {prerequisites.map((p) => (
                        <div key={p.id} className="inline-flex items-center gap-2 rounded-full border border-[#EAECEF] bg-white px-3 py-1 text-xs">
                            <span className="font-medium text-[#141416]">{p.required_title}</span>
                            {p.min_score != null && <Pill tone="chip">Min. {p.min_score}</Pill>}
                            <button
                                type="button"
                                onClick={() => router.delete(`/admin/courses/${courseId}/items/${itemId}/prerequisites/${p.id}`, { preserveScroll: true })}
                                className="font-medium text-[#C82333] hover:underline"
                            >
                                Hapus
                            </button>
                        </div>
                    ))}
                </div>
            )}
            {candidates.length > 0 && (
                <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
                    <FormSelect value={requiredId} onChange={(e) => setRequiredId(e.target.value)} className="h-9 flex-1 text-xs">
                        {candidates.map((c) => (
                            <option key={c.id} value={c.id}>{c.chapterTitle}: {c.title}</option>
                        ))}
                    </FormSelect>
                    <FormInput
                        type="number"
                        min={0}
                        max={100}
                        placeholder="Min. Skor"
                        value={minScore}
                        onChange={(e) => setMinScore(e.target.value)}
                        className="h-9 w-28 text-xs"
                    />
                    <Button type="submit" variant="outline" size="sm" disabled={busy}>+ Prasyarat</Button>
                </form>
            )}
        </div>
    );
}
