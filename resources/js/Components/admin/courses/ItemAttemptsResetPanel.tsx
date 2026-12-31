import { router } from '@inertiajs/react';
import Pill from '@/Components/atoms/Pill';

export interface AdminAttemptSummaryRow {
    user_id: number;
    username: string;
    name: string;
    attempts_count: number;
    best_score: number;
    status: string;
}

export default function ItemAttemptsResetPanel({
    courseId,
    itemId,
    attempts,
}: {
    courseId: number;
    itemId: number;
    attempts: readonly AdminAttemptSummaryRow[];
}) {
    if (attempts.length === 0) {
        return null;
    }

    return (
        <div className="space-y-2">
            <div className="text-xs font-semibold text-[#141416]">Percobaan Peserta ({attempts.length})</div>
            <div className="divide-y divide-[#EAECEF] rounded-xl border border-[#EAECEF] bg-white">
                {attempts.map((row) => (
                    <div key={row.user_id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-[#141416]">@{row.username}</span>
                            <Pill tone={row.status === 'passed' ? 'emerald' : 'magenta'}>{row.status}</Pill>
                            <span className="font-mono text-[#5E626A] tabular-kpi">
                                {row.attempts_count}x, skor {row.best_score}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => router.delete(`/admin/courses/${courseId}/items/${itemId}/users/${row.user_id}/reset`, { preserveScroll: true })}
                            className="font-medium text-[#C82333] hover:underline"
                        >
                            Reset Percobaan
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
