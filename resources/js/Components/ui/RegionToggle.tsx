import type { RegionFilter } from '@/types/contest';

interface RegionToggleProps {
    region: RegionFilter;
    onChange: (next: RegionFilter) => void;
}

export default function RegionToggle({ region, onChange }: RegionToggleProps) {
    return (
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold">
            <button
                type="button"
                onClick={() => onChange('all')}
                className={`rounded-md px-3 py-1.5 ${
                    region === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                }`}
            >
                Semua Peserta
            </button>
            <button
                type="button"
                onClick={() => onChange('majalengka')}
                className={`rounded-md px-3 py-1.5 ${
                    region === 'majalengka'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                }`}
            >
                Majalengka Regional
            </button>
        </div>
    );
}
