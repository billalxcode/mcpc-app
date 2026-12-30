import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { getStarterTemplate } from '@/utils/templates';

interface SubmitFormData {
    language_code: string;
    source_code: string;
    source_file: File | null;
    contest_id: number | null;
}

export function useCodeSubmissionForm(
    problemSlug: string,
    defaultLanguage: string,
    contestId: number | null,
) {
    const form = useForm<SubmitFormData>({
        language_code: defaultLanguage,
        source_code: getStarterTemplate(defaultLanguage),
        source_file: null,
        contest_id: contestId,
    });

    const changeLanguage = (nextLang: string) => {
        const currentTemplate = getStarterTemplate(form.data.language_code);
        const canReplace =
            form.data.source_code.trim() === '' ||
            form.data.source_code === currentTemplate;
        form.setData((prev) => ({
            ...prev,
            language_code: nextLang,
            source_code: canReplace
                ? getStarterTemplate(nextLang)
                : prev.source_code,
        }));
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/problems/${problemSlug}/submit`, {
            forceFormData: form.data.source_file !== null,
        });
    };

    return { ...form, changeLanguage, submit };
}
