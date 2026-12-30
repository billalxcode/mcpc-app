import { Link } from '@inertiajs/react';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import VerdictBadge from '@/Components/VerdictBadge';
import type { SubmissionSummary } from '@/types/submission';

export default function RecentSubmissionsCard({ submissions }: { submissions: SubmissionSummary[] }) {
    if (submissions.length === 0) {
        return null;
    }

    return (
        <SurfaceCard>
            <h3 className="text-sm font-medium text-[#141416]">Submission Terakhir Anda</h3>
            <div className="mt-3 divide-y divide-[#EAECEF] text-xs">
                {submissions.map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between py-2.5">
                        <Link href={`/submissions/${sub.id}`} className="font-mono font-medium text-[#1A76FF] hover:underline">
                            #{sub.id}
                        </Link>
                        <div className="flex items-center gap-2">
                            <VerdictBadge verdict={sub.verdict} label={sub.verdict_label} />
                            <span className="font-mono text-[#767A82] tabular-kpi">{sub.score}</span>
                        </div>
                    </div>
                ))}
            </div>
        </SurfaceCard>
    );
}
