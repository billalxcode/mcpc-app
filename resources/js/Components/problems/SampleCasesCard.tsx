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
            <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>{label}</span>
                <button
                    type="button"
                    onClick={onCopy}
                    className="text-blue-600 hover:underline"
                >
                    {isCopied ? 'Disalin' : 'Salin'}
                </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
                {value}
            </pre>
        </div>
    );
}

export default function SampleCasesCard({
    samples,
}: {
    samples: SampleCase[];
}) {
    const { copiedKey, copy } = useClipboard();

    if (samples.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">
                Contoh Masukan &amp; Keluaran
            </h2>
            {samples.map((sample, idx) => (
                <div key={sample.id} className="grid gap-4 sm:grid-cols-2">
                    <SampleBox
                        label={`Contoh Masukan #${idx + 1}`}
                        value={sample.input}
                        isCopied={copiedKey === `in-${sample.id}`}
                        onCopy={() => copy(`in-${sample.id}`, sample.input)}
                    />
                    <SampleBox
                        label={`Contoh Keluaran #${idx + 1}`}
                        value={sample.output}
                        isCopied={copiedKey === `out-${sample.id}`}
                        onCopy={() => copy(`out-${sample.id}`, sample.output)}
                    />
                </div>
            ))}
        </div>
    );
}
