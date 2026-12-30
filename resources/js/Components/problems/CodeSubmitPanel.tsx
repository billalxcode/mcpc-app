import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { Link } from '@inertiajs/react';
import CodeMirror from '@uiw/react-codemirror';
import { useCodeSubmissionForm } from '@/hooks/useCodeSubmissionForm';
import type { LanguageOption } from '@/types/problem';

interface CodeSubmitPanelProps {
    problemSlug: string;
    languages: LanguageOption[];
    contestId: number | null;
    isAuthenticated: boolean;
}

export default function CodeSubmitPanel({
    problemSlug,
    languages,
    contestId,
    isAuthenticated,
}: CodeSubmitPanelProps) {
    const { data, setData, processing, errors, changeLanguage, submit } =
        useCodeSubmissionForm(problemSlug, languages[0]?.code ?? 'cpp20', contestId);

    if (!isAuthenticated) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="text-base font-bold text-slate-900">Kirim Solusi</h2>
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                    Silakan <Link href="/login" className="font-semibold text-blue-600 hover:underline">masuk</Link> terlebih dahulu untuk mengirim solusi.
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">Kirim Solusi</h2>
            <form onSubmit={submit} className="mt-4 space-y-4">
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Bahasa</label>
                    <select value={data.language_code} onChange={(e) => changeLanguage(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                        {languages.map((lang) => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Editor Kode</label>
                    <div className="overflow-hidden rounded-lg border border-slate-300">
                        <CodeMirror value={data.source_code} height="320px" theme={oneDark} extensions={[data.language_code === 'python3' ? python() : cpp()]} onChange={(val) => setData('source_code', val)} />
                    </div>
                    {errors.source_code && <p className="mt-1 text-xs text-red-600">{errors.source_code}</p>}
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600">Atau unggah file (.cpp, .c, .py)</label>
                    <input type="file" accept=".cpp,.cc,.cxx,.c,.py,.txt" onChange={(e) => setData('source_file', e.target.files?.[0] ?? null)} className="mt-1 block w-full text-xs text-slate-600" />
                </div>
                <button type="submit" disabled={processing} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                    {processing ? 'Mengirim...' : 'Submit Kode'}
                </button>
            </form>
        </div>
    );
}
