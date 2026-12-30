import { useState } from 'react';

export function useClipboard(timeoutMs = 1500): {
    copiedKey: string | null;
    copy: (key: string, value: string) => void;
} {
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const copy = (key: string, value: string) => {
        navigator.clipboard?.writeText(value);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), timeoutMs);
    };

    return { copiedKey, copy };
}
