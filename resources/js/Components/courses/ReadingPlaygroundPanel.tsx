import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { useHttp } from '@inertiajs/react';
import CodeMirror from '@uiw/react-codemirror';
import { useEffect, useMemo, useState } from 'react';
import Button from '@/Components/atoms/Button';
import { FormSelect, FormTextarea } from '@/Components/atoms/FormControls';
import Icon from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import VerdictBadge from '@/Components/VerdictBadge';
import { formatKb, formatMs } from '@/utils/format';

interface ExtractedBlock {
    lang: string;
    code: string;
}

interface PlaygroundPayload {
    language_code: string;
    source_code: string;
    stdin: string;
}

interface PlaygroundResult {
    compiled: boolean;
    compile_output: string | null;
    verdict: string;
    verdict_label: string;
    stdout: string;
    time_ms: number | null;
    memory_kb: number | null;
}

const LANGUAGE_CHOICES = [
    { code: 'cpp20', label: 'C++20 (GCC)' },
    { code: 'cpp23', label: 'C++23 (GCC)' },
    { code: 'python3', label: 'Python 3' },
    { code: 'pypy3', label: 'PyPy 3' },
    { code: 'rust', label: 'Rust (2021)' },
    { code: 'go', label: 'Go (1.19)' },
    { code: 'java', label: 'Java 17 (OpenJDK)' },
];

function extractCodeBlocks(markdown: string): ExtractedBlock[] {
    const regex = /```(cpp|c\+\+|python|py|rust|go|java)?\n([\s\S]*?)```/gi;
    const blocks: ExtractedBlock[] = [];
    let match = regex.exec(markdown);
    while (match !== null) {
        const rawLang = (match[1] ?? 'cpp').toLowerCase();
        const lang = rawLang === 'python' || rawLang === 'py' ? 'python3' : rawLang === 'rust' || rawLang === 'go' || rawLang === 'java' ? rawLang : 'cpp20';
        const code = match[2].trim();
        if (code) {
            blocks.push({ lang, code });
        }
        match = regex.exec(markdown);
    }
    return blocks;
}

function PlaygroundOutput({ result, errorMsg }: { result: PlaygroundResult | null; errorMsg: string | null }) {
    if (errorMsg) {
        return <div className="rounded-xl bg-[#FEE2E2] p-3 text-xs text-[#C82333]">{errorMsg}</div>;
    }
    if (!result) {
        return (
            <div className="flex h-[112px] items-center justify-center rounded-xl bg-white p-3 text-center text-xs text-[#5E626A]">
                Klik Jalankan Kode untuk mengeksekusi contoh di sandbox mcpcbox.
            </div>
        );
    }
    if (!result.compiled && result.compile_output) {
        return <pre className="max-h-[140px] overflow-auto rounded-xl bg-[#FFFBEB] p-3 font-mono text-xs text-[#78350F]">{result.compile_output}</pre>;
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
            <pre className="min-h-[82px] max-h-[140px] overflow-auto rounded-xl bg-[#1E1D22] p-3 font-mono text-xs text-[#F4F5F7]">
                {result.stdout !== '' ? result.stdout : '(stdout kosong)'}
            </pre>
        </div>
    );
}

export default function ReadingPlaygroundPanel({ courseSlug, markdown }: { courseSlug: string; markdown: string }) {
    const blocks = useMemo(() => extractCodeBlocks(markdown), [markdown]);
    const [open, setOpen] = useState(false);
    const [blockIdx, setBlockIdx] = useState(0);
    const [lang, setLang] = useState(() => blocks[0]?.lang ?? 'cpp20');
    const [code, setCode] = useState(() => blocks[0]?.code ?? '');
    const [stdin, setStdin] = useState('');
    const [result, setResult] = useState<PlaygroundResult | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const http = useHttp<PlaygroundPayload, PlaygroundResult>({ language_code: lang, source_code: code, stdin });

    useEffect(() => {
        setBlockIdx(0);
        setLang(blocks[0]?.lang ?? 'cpp20');
        setCode(blocks[0]?.code ?? '');
        setResult(null);
        setErrorMsg(null);
    }, [blocks]);

    if (blocks.length === 0) {
        return null;
    }

    const selectBlock = (idx: number) => {
        setBlockIdx(idx);
        setLang(blocks[idx].lang);
        setCode(blocks[idx].code);
        setResult(null);
    };

    const run = () => {
        setErrorMsg(null);
        http.transform(() => ({ language_code: lang, source_code: code, stdin }));
        http.post(`/courses/${courseSlug}/run`, {
            onSuccess: (data) => setResult(data),
            onError: () => setErrorMsg('Gagal menjalankan kode di sandbox.'),
        });
    };

    const isPython = lang === 'python3' || lang === 'pypy3';

    return (
        <div className="mt-6 rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <Icon name="code" className="h-4 w-4 text-[#1A76FF]" />
                    <span className="text-sm font-medium text-[#141416]">Interactive Code Playground</span>
                    <Pill tone="chip">Sandbox mcpcbox</Pill>
                </div>
                <Button variant={open ? 'outline' : 'obsidian'} size="sm" onClick={() => setOpen((v) => !v)}>
                    {open ? 'Tutup Playground' : 'Coba Jalankan Kode'}
                </Button>
            </div>

            {open && (
                <div className="mt-4 space-y-3.5 border-t border-[#EAECEF] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {blocks.length > 1 && blocks.map((_, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => selectBlock(idx)}
                                    className={`min-h-[34px] rounded-full px-3 text-xs font-medium transition ${blockIdx === idx ? 'bg-[#141416] text-white' : 'bg-white text-[#4C4C4C] hover:bg-[#EAECEF]'}`}
                                >
                                    Contoh {idx + 1}
                                </button>
                            ))}
                        </div>
                        <FormSelect value={lang} onChange={(e) => setLang(e.target.value)} className="h-9 w-44 !rounded-full text-xs">
                            {LANGUAGE_CHOICES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
                        </FormSelect>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
                        <CodeMirror
                            value={code}
                            height="210px"
                            basicSetup={{ tabSize: 2 }}
                            extensions={[isPython ? python() : cpp()]}
                            onChange={(val) => setCode(val)}
                        />
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-medium text-[#5E626A]">Stdin (Masukan)</span>
                            <FormTextarea
                                rows={4}
                                value={stdin}
                                onChange={(e) => setStdin(e.target.value)}
                                placeholder="Masukkan input contoh jika diperlukan..."
                                className="font-mono text-xs"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-medium text-[#5E626A]">Keluaran Sandbox</span>
                            <PlaygroundOutput result={result} errorMsg={errorMsg} />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button variant="obsidian" size="sm" disabled={http.processing} onClick={run}>
                            {http.processing ? 'Menjalankan...' : 'Jalankan Kode'}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
