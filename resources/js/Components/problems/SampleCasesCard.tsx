import SurfaceCard from '@/Components/atoms/SurfaceCard';
import { useClipboard } from '@/hooks/useClipboard';
import type { SampleCase } from '@/types/problem';

function SampleBox({
    label,
    value,
    isCopied,
    onCopy,
}: {
    label: string;
    value: string;
    isCopied: boolean;
    onCopy: () => void;
}) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#4C4C4C]">
                <span>{label}</span>
                <button type="button" onClick={onCopy} className="rounded-full bg-[#EEEFF1] px-2.5 py-0.5 text-[11px] font-medium text-[#141416] hover:bg-[#E2E4E9]">
                    {isCopied ? 'Disalin' : 'Salin'}
                </button>
            </div>
            <pre className="overflow-x-auto rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-3.5 font-mono text-xs text-[#141416]">
                {value}
            </pre>
        </div>
    );
}

export default function SampleCasesCard({ samples }: { samples: SampleCase[] }) {
    const { copiedKey, copy } = useClipboard();

    if (samples.length === 0) {
        return null;
    }

    return (
        <SurfaceCard className="space-y-4">
            <h2 className="text-[17px] font-medium text-[#141416]">Contoh Masukan dan Keluaran</h2>
            {samples.map((sample, idx) => (
                <div key={sample.id} className="grid gap-4 sm:grid-cols-2">
                    <SampleBox label={`Masukan #${idx + 1}`} value={sample.input} isCopied={copiedKey === `in-${sample.id}`} onCopy={() => copy(`in-${sample.id}`, sample.input)} />
                    <SampleBox label={`Keluaran #${idx + 1}`} value={sample.output} isCopied={copiedKey === `out-${sample.id}`} onCopy={() => copy(`out-${sample.id}`, sample.output)} />
                </div>
            ))}
        </SurfaceCard>
    );
}
