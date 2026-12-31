import { useHttp } from '@inertiajs/react';
import { useState } from 'react';
import Button from '@/Components/atoms/Button';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import Tooltip from '@/Components/atoms/Tooltip';
import VerdictBadge from '@/Components/VerdictBadge';
import { formatKb, formatMs } from '@/utils/format';

interface SampleRunPayload {
    language_code: string;
    source_code: string;
    stdin: string;
}

interface SampleRunResult {
    compiled: boolean;
    compile_output: string | null;
    compile_time_ms: number | null;
    verdict: string;
    verdict_label: string;
    stdout: string;
    time_ms: number | null;
    memory_kb: number | null;
}

function RunOutputBody({ result, errorMessage }: { result: SampleRunResult | null; errorMessage: string | null }) {
    if (errorMessage) {
        return <div className="rounded-xl bg-[#FEE2E2] p-3 text-xs text-[#C82333]">{errorMessage}</div>;
    }
    if (!result) {
        return (
            <div className="flex h-[116px] items-center justify-center rounded-xl bg-[#F6F7F9] p-3 text-center text-xs text-[#767A82]">
                Klik Jalankan untuk menguji stdout kode terhadap input contoh.
            </div>
        );
    }
    if (!result.compiled && result.compile_output) {
        return <pre className="max-h-[150px] overflow-auto rounded-xl bg-[#FFFBEB] p-3 font-mono text-xs text-[#78350F]">{result.compile_output}</pre>;
    }
    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <VerdictBadge verdict={result.verdict} label={result.verdict_label} />
                <div className="flex items-center gap-1.5">
                    <Pill tone="chip" className="font-mono tabular-kpi">{formatMs(result.time_ms)}</Pill>
                    <Pill tone="chip" className="font-mono tabular-kpi">{formatKb(result.memory_kb)}</Pill>
                </div>
            </div>
            <pre className="min-h-[82px] max-h-[150px] overflow-auto rounded-xl bg-[#1E1D22] p-3 font-mono text-xs text-[#F4F5F7]">
                {result.stdout !== '' ? result.stdout : '(stdout kosong)'}
            </pre>
        </div>
    );
}

export default function SampleRunDrawer({
    problemSlug,
    languageCode,
    sourceCode,
    defaultInput,
    isAuthenticated,
    onClose,
}: {
    problemSlug: string;
    languageCode: string;
    sourceCode: string;
    defaultInput: string;
    isAuthenticated: boolean;
    onClose: () => void;
}) {
    const [stdin, setStdin] = useState(defaultInput);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const runner = useHttp<SampleRunPayload, SampleRunResult>({ language_code: languageCode, source_code: sourceCode, stdin });

    const executeSample = () => {
        setErrorMessage(null);
        runner.transform(() => ({ language_code: languageCode, source_code: sourceCode, stdin }));
        void runner.post(`/problems/${problemSlug}/run`, {
            onError: () => setErrorMessage('Gagal menjalankan kode. Pastikan kode tidak kosong dan worker aktif.'),
        }).catch(() => setErrorMessage('Worker sandbox sedang tidak merespons.'));
    };

    return (
        <div className="rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAECEF] pb-3">
                <div className="flex items-center gap-2">
                    <Icon name="code" className="h-4 w-4 text-[#1A76FF]" />
                    <span className="text-xs font-semibold text-[#141416]">Uji Contoh &amp; Custom Input</span>
                </div>
                <div className="flex items-center gap-2">
                    {defaultInput !== '' && stdin !== defaultInput && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => setStdin(defaultInput)} className="!px-2.5 !py-1 text-xs">
                            Reset Sample
                        </Button>
                    )}
                    {isAuthenticated ? (
                        <Button type="button" variant="obsidian" size="sm" disabled={runner.processing} onClick={executeSample} className="!px-3.5 !py-1.5 text-xs">
                            {runner.processing ? 'Menjalankan...' : 'Jalankan'}
                        </Button>
                    ) : (
                        <Button variant="obsidian" size="sm" href="/login" className="!px-3.5 !py-1.5 text-xs">
                            Masuk untuk Uji
                        </Button>
                    )}
                    <Tooltip label="Tutup" align="end">
                        <button type="button" onClick={onClose} aria-label="Tutup panel uji contoh" className="rounded-full p-1 text-[#767A82] hover:bg-[#E7E8EC] hover:text-[#141416]">
                            <Icon name="close" className="h-3.5 w-3.5" />
                        </button>
                    </Tooltip>
                </div>
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div>
                    <label htmlFor="custom-stdin" className="mb-1.5 block text-[11px] font-medium text-[#767A82]">Input (stdin)</label>
                    <textarea
                        id="custom-stdin"
                        value={stdin}
                        onChange={(e) => setStdin(e.target.value)}
                        rows={5}
                        placeholder="Masukkan input uji coba..."
                        className="w-full rounded-xl border border-[#E5E7EB] bg-white p-3 font-mono text-xs text-[#141416] focus:border-[#141416] focus:outline-none"
                    />
                </div>
                <div>
                    <div className="mb-1.5 text-[11px] font-medium text-[#767A82]">Hasil Eksekusi</div>
                    <RunOutputBody result={runner.response} errorMessage={errorMessage} />
                </div>
            </div>
        </div>
    );
}
