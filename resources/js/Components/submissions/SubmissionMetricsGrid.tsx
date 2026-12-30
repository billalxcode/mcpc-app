import type { SubmissionDetail } from '@/types/submission';
import { formatKb, formatMs } from '@/utils/format';

function MetricTile({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg bg-slate-50 px-3 py-2">
            <div className="text-slate-400">{label}</div>
            <div className="mt-0.5 font-semibold text-slate-800">{value}</div>
        </div>
    );
}

export default function SubmissionMetricsGrid({
    submission,
}: {
    submission: SubmissionDetail;
}) {
    return (
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 font-mono text-xs sm:grid-cols-5">
            <MetricTile label="Queue Wait" value={formatMs(submission.queue_wait_ms)} />
            <MetricTile label="Compile Time" value={formatMs(submission.compile_time_ms)} />
            <MetricTile label="Max Exec Time" value={formatMs(submission.max_time_ms)} />
            <MetricTile label="Total Grader" value={formatMs(submission.total_eval_time_ms)} />
            <MetricTile label="Max Memory" value={formatKb(submission.max_memory_kb)} />
        </div>
    );
}
