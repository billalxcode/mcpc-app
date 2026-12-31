import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import CodeMirror from '@uiw/react-codemirror';
import { useState } from 'react';
import Button from '@/Components/atoms/Button';
import { FormSelect } from '@/Components/atoms/FormControls';
import Icon from '@/Components/atoms/Icon';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import SampleRunDrawer from '@/Components/problems/SampleRunDrawer';
import { useCodeSubmissionForm } from '@/hooks/useCodeSubmissionForm';
import type { LanguageOption } from '@/types/problem';

interface CodeSubmitPanelProps {
    problemSlug: string;
    languages: LanguageOption[];
    contestId: number | null;
    isAuthenticated: boolean;
    expanded: boolean;
    defaultSampleInput?: string;
    onToggleExpand: () => void;
}

export default function CodeSubmitPanel({
    problemSlug,
    languages,
    contestId,
    isAuthenticated,
    expanded,
    defaultSampleInput = '',
    onToggleExpand,
}: CodeSubmitPanelProps) {
    const { data, setData, processing, errors, changeLanguage, submit } =
        useCodeSubmissionForm(problemSlug, languages[0]?.code ?? 'cpp20', contestId);
    const [showRunner, setShowRunner] = useState(false);
    const editorHeight = expanded ? '620px' : (showRunner ? '390px' : '500px');
    const isPython = data.language_code === 'python3' || data.language_code === 'pypy3';

    return (
        <SurfaceCard padding="sm" className="flex flex-col gap-3 sm:p-5">
            <form onSubmit={submit} className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#EAECEF] pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <FormSelect
                            id="language-select"
                            aria-label="Bahasa pemrograman"
                            value={data.language_code}
                            onChange={(e) => changeLanguage(e.target.value)}
                            className="h-[38px] w-44 !rounded-full !py-1.5 text-xs font-medium"
                        >
                            {languages.map((lang) => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                        </FormSelect>

                        <label className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#4C4C4C] transition hover:bg-[#F6F7F9] hover:text-[#141416]">
                            <Icon name="upload" className="h-3.5 w-3.5" />
                            <span className="max-w-[120px] truncate">
                                {data.source_file ? data.source_file.name : 'Unggah Berkas'}
                            </span>
                            <input
                                type="file"
                                accept=".cpp,.cc,.cxx,.c,.py,.rs,.go,.java,.txt"
                                onChange={(e) => setData('source_file', e.target.files?.[0] ?? null)}
                                className="sr-only"
                            />
                        </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant={showRunner ? 'obsidian' : 'outline'}
                            size="sm"
                            onClick={() => setShowRunner((v) => !v)}
                            className="min-h-[38px] px-3.5"
                        >
                            <Icon name="code" className="h-3.5 w-3.5" />
                            <span>Uji Contoh</span>
                        </Button>
                        <Button
                            variant="circle"
                            size="icon"
                            ariaLabel={expanded ? 'Kecilkan editor' : 'Perbesar editor'}
                            tooltip={expanded ? 'Kecilkan' : 'Perbesar'}
                            tooltipAlign="end"
                            onClick={onToggleExpand}
                            className="!h-[38px] !w-[38px]"
                        >
                            <Icon name={expanded ? 'minimize' : 'maximize'} className="h-4 w-4" />
                        </Button>
                        {isAuthenticated ? (
                            <Button type="submit" variant="obsidian" size="sm" disabled={processing} className="min-h-[38px] px-5">
                                {processing ? 'Mengirim...' : 'Submit Solusi'}
                            </Button>
                        ) : (
                            <Button variant="obsidian" size="sm" href="/login" className="min-h-[38px] px-5">
                                Masuk untuk Submit
                            </Button>
                        )}
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#2C2C30]">
                    <CodeMirror
                        value={data.source_code}
                        height={editorHeight}
                        theme={oneDark}
                        basicSetup={{ tabSize: 2 }}
                        extensions={[isPython ? python() : cpp()]}
                        onChange={(val) => setData('source_code', val)}
                        className="text-[13.5px]"
                    />
                </div>

                {errors.source_code && (
                    <p className="text-xs font-medium text-[#C82333]">{errors.source_code}</p>
                )}
            </form>

            {showRunner && (
                <SampleRunDrawer
                    problemSlug={problemSlug}
                    languageCode={data.language_code}
                    sourceCode={data.source_code}
                    defaultInput={defaultSampleInput}
                    isAuthenticated={isAuthenticated}
                    onClose={() => setShowRunner(false)}
                />
            )}
        </SurfaceCard>
    );
}
