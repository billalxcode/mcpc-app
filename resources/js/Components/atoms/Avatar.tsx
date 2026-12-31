import { useEffect, useState } from 'react';

const AVATAR_TONES = [
    'bg-[#0FAA28] text-white',
    'bg-[#1A76FF] text-white',
    'bg-[#FF368B] text-white',
    'bg-[#222126] text-white',
];

const SIZE_MAP = {
    sm: { className: 'h-8 w-8 text-[11px]', px: 32 },
    md: { className: 'h-10 w-10 text-xs', px: 40 },
    lg: { className: 'h-14 w-14 text-sm', px: 56 },
};

function extractInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return '?';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function pickTone(name: string): string {
    const code = name.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    return AVATAR_TONES[code % AVATAR_TONES.length];
}

export default function Avatar({
    name,
    src,
    size = 'md',
}: {
    name: string;
    src?: string | null;
    size?: 'sm' | 'md' | 'lg';
}) {
    const [failed, setFailed] = useState(false);
    const { className: dim, px } = SIZE_MAP[size];

    useEffect(() => {
        setFailed(false);
    }, [src]);

    if (src && !failed) {
        return (
            <img
                src={src}
                alt={name}
                width={px}
                height={px}
                onError={() => setFailed(true)}
                className={`inline-block shrink-0 rounded-full object-cover ring-2 ring-white ${dim}`}
            />
        );
    }

    return (
        <span
            title={name}
            aria-label={name}
            className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-white ${dim} ${pickTone(name)}`}
        >
            {extractInitials(name)}
        </span>
    );
}
