import type { SubmissionDetail } from '@/types/submission';
import { formatKb, formatMs } from '@/utils/format';

function MetricTile({ label, value, spanFullOnMobile = false }: { label: string; value: string; spanFullOnMobile?: boolean }) {
    return (
        <div className={`rounded-2xl bg-[#F6F7F9] px-4 py-3 ${spanFullOnMobile ? 'col-span-2 sm:col-span-1' : ''}`}>
            <div className="text-[11px] text-[#767A82]">{label}</div>
            <div className="mt-1 font-mono text-sm font-semibold text-[#141416] tabular-kpi">{value}</div>
        </div>
    );
}

export default function SubmissionMetricsGrid({ submission }: { submission: SubmissionDetail }) {
    return (
        <div className="grid grid-cols-2 gap-3 border-t border-[#EAECEF] pt-5 sm:grid-cols-3 lg:grid-cols-5">
            <MetricTile label="Queue Wait" value={formatMs(submission.queue_wait_ms)} />
            <MetricTile label="Compile Time" value={formatMs(submission.compile_time_ms)} />
            <MetricTile label="Max Exec Time" value={formatMs(submission.max_time_ms)} />
            <MetricTile label="Max Memory" value={formatKb(submission.max_memory_kb)} />
            <MetricTile label="Total Grader" value={formatMs(submission.total_eval_time_ms)} spanFullOnMobile />
        </div>
    );
}
