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
    return new Date(iso).toLocaleString('id-ID');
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
