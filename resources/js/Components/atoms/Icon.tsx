export type IconName =
    | 'folder-problem'
    | 'clipboard-task'
    | 'users-group'
    | 'arrow-up-right'
    | 'settings'
    | 'bell'
    | 'calendar'
    | 'infinity'
    | 'sigma'
    | 'percent'
    | 'chevron-down'
    | 'plus'
    | 'menu'
    | 'close'
    | 'code'
    | 'trophy'
    | 'book'
    | 'check-circle'
    | 'layers'
    | 'search'
    | 'arrow-left'
    | 'maximize'
    | 'minimize'
    | 'copy'
    | 'upload'
    | 'eye'
    | 'eye-off';

const ICON_PATHS: Record<IconName, readonly string[]> = {
    'folder-problem': [
        'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
        'M9 13h6',
    ],
    'clipboard-task': [
        'M9 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
        'M10 9h4',
        'M10 13h4',
        'M10 17h2',
    ],
    'users-group': [
        'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1',
        'M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
        'M21 19v-1a3.5 3.5 0 0 0-2.5-3.35',
        'M16.5 4.2a3.5 3.5 0 0 1 0 6.6',
    ],
    'arrow-up-right': ['M7 17 17 7', 'M8 7h9v9'],
    settings: [
        'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
        'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
    ],
    bell: [
        'M6 8a6 6 0 0 1 12 0c0 5 2 7 2 7H4s2-2 2-7Z',
        'M10 19a2 2 0 0 0 4 0',
    ],
    calendar: [
        'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z',
        'M16 3v4',
        'M8 3v4',
        'M4 11h16',
    ],
    infinity: [
        'M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8Z',
    ],
    sigma: ['M18 5H7l6 7-6 7h11'],
    percent: [
        'M19 5 5 19',
        'M7.5 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
        'M16.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
    ],
    'chevron-down': ['m6 9 6 6 6-6'],
    plus: ['M12 5v14', 'M5 12h14'],
    menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
    close: ['M18 6 6 18', 'M6 6l12 12'],
    code: ['m8 9-4 3 4 3', 'm16 9 4 3-4 3', 'm13 5-2 14'],
    trophy: [
        'M7 4h10v5a5 5 0 0 1-10 0V4Z',
        'M7 6H4v2a3 3 0 0 0 3 3',
        'M17 6h3v2a3 3 0 0 1-3 3',
        'M12 14v5',
        'M8 19h8',
    ],
    book: [
        'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z',
        'M4 18.5A2.5 2.5 0 0 1 6.5 16H20',
    ],
    'check-circle': [
        'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
        'm9 12 2 2 4-4',
    ],
    layers: ['m12 3 9 4.5-9 4.5-9-4.5L12 3Z', 'm3 12 9 4.5 9-4.5', 'm3 16.5 9 4.5 9-4.5'],
    search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
    'arrow-left': ['M19 12H5', 'm12 19-7-7 7-7'],
    maximize: ['M15 3h6v6', 'M9 21H3v-6', 'M21 3l-7 7', 'M3 21l7-7'],
    minimize: ['M4 14h6v6', 'M20 10h-6V4', 'M14 10l7-7', 'M3 21l7-7'],
    copy: ['M9 9h10v10H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
    upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm17 8-5-5-5 5', 'M12 3v12'],
    eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
    'eye-off': [
        'M9.88 9.88a3 3 0 1 0 4.24 4.24',
        'M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68',
        'M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61',
        'M2 2l20 20',
    ],
};

export default function Icon({
    name,
    className = 'h-4 w-4',
}: {
    name: IconName;
    className?: string;
}) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            {ICON_PATHS[name].map((d) => (
                <path key={d} d={d} />
            ))}
        </svg>
    );
}
