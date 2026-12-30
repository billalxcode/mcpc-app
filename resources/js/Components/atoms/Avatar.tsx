const AVATAR_TONES = [
    'bg-[#0FAA28] text-white',
    'bg-[#1A76FF] text-white',
    'bg-[#FF368B] text-white',
    'bg-[#222126] text-white',
];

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
    size = 'md',
}: {
    name: string;
    size?: 'sm' | 'md';
}) {
    const dim = size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-10 w-10 text-xs';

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
