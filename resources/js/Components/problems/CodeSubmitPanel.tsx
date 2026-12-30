import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import CodeMirror from '@uiw/react-codemirror';
import Button from '@/Components/atoms/Button';
import { FormSelect } from '@/Components/atoms/FormControls';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import FormField from '@/Components/molecules/FormField';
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
            <SurfaceCard>
                <h2 className="text-[17px] font-medium text-[#141416]">Kirim Solusi</h2>
                <p className="mt-3 rounded-2xl bg-[#F6F7F9] p-4 text-sm text-[#4C4C4C]">
                    Silakan masuk terlebih dahulu untuk mengirimkan kode dan mendapatkan evaluasi langsung.
                </p>
                <div className="mt-4">
                    <Button variant="obsidian" href="/login">Masuk ke Akun</Button>
                </div>
            </SurfaceCard>
        );
    }

    return (
        <SurfaceCard>
            <h2 className="text-[17px] font-medium text-[#141416]">Kirim Solusi</h2>
            <form onSubmit={submit} className="mt-4 space-y-4">
                <FormField label="Bahasa Pemrograman" htmlFor="language-select">
                    <FormSelect id="language-select" value={data.language_code} onChange={(e) => changeLanguage(e.target.value)}>
                        {languages.map((lang) => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                    </FormSelect>
                </FormField>
                <FormField label="Editor Kode" error={errors.source_code}>
                    <div className="overflow-hidden rounded-2xl border border-[#EAECEF]">
                        <CodeMirror value={data.source_code} height="320px" theme={oneDark} extensions={[data.language_code === 'python3' ? python() : cpp()]} onChange={(val) => setData('source_code', val)} />
                    </div>
                </FormField>
                <FormField label="Unggah Berkas Opsional (.cpp, .c, .py)" htmlFor="source-file">
                    <input id="source-file" type="file" accept=".cpp,.cc,.cxx,.c,.py,.txt" onChange={(e) => setData('source_file', e.target.files?.[0] ?? null)} className="block w-full rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-2 text-xs text-[#4C4C4C]" />
                </FormField>
                <Button type="submit" variant="obsidian" disabled={processing} className="w-full">
                    {processing ? 'Mengirim ke Grader...' : 'Submit Solusi'}
                </Button>
            </form>
        </SurfaceCard>
    );
}
