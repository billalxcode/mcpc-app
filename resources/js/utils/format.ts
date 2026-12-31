export function formatMs(value: number | null): string {
    return value !== null ? `${value} ms` : '-';
}

export function formatKb(value: number | null): string {
    return value !== null ? `${value} KB` : '-';
}

export function formatMb(kb: number): string {
    return `${Math.round(kb / 1024)} MB`;
}

export function formatDateTime(iso: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(iso));
}

export function formatDurationRange(startIso: string, endIso: string): string {
    const minutes = Math.max(0, Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000));
    const hrs = Math.floor(minutes / 60);
    const rem = minutes % 60;
    if (hrs === 0) {
        return `${rem} menit`;
    }
    return rem > 0 ? `${hrs} jam ${rem} mnt` : `${hrs} jam`;
}

export function formatCountdownLabel(startIso: string, endIso: string): string {
    const now = Date.now();
    const start = new Date(startIso).getTime();
    const end = new Date(endIso).getTime();
    const target = now < start ? start : now < end ? end : null;
    if (target === null) {
        return 'Kontes telah berakhir';
    }
    const prefix = now < start ? 'Mulai dalam' : 'Sisa waktu';
    return `${prefix}: ${formatDurationSeconds(Math.max(0, Math.floor((target - now) / 1000)))}`;
}

function formatDurationSeconds(totalSeconds: number): string {
    const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
}
