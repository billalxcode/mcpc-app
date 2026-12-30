import { Link } from '@inertiajs/react';
import VerdictBadge from '@/Components/VerdictBadge';
import type { SubmissionSummary } from '@/types/submission';

export default function RecentSubmissionsCard({
    submissions,
}: {
    submissions: SubmissionSummary[];
}) {
    if (submissions.length === 0) {
        return null;
    }

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">
                Submission Terakhir Anda
            </h3>
            <div className="mt-3 divide-y divide-slate-100 text-xs">
                {submissions.map((sub) => (
                    <div
                        key={sub.id}
                        className="flex items-center justify-between py-2"
                    >
                        <Link
                            href={`/submissions/${sub.id}`}
                            className="font-mono text-blue-600 hover:underline"
                        >
                            #{sub.id}
                        </Link>
                        <div className="flex items-center gap-2">
                            <VerdictBadge
                                verdict={sub.verdict}
                                label={sub.verdict_label}
                            />
                            <span className="font-mono text-slate-500">
                                {sub.score}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
