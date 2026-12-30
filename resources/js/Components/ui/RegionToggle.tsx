import SegmentedSwitcher, { type SegmentOption } from '@/Components/molecules/SegmentedSwitcher';
import type { RegionFilter } from '@/types/contest';

const OPTIONS: readonly SegmentOption<RegionFilter>[] = [
    { value: 'all', label: 'Semua Peserta', ariaLabel: 'Tampilkan semua peserta' },
    { value: 'majalengka', label: 'Majalengka Regional', ariaLabel: 'Filter peserta Majalengka Regional' },
];

export default function RegionToggle({
    region,
    onChange,
}: {
    region: RegionFilter;
    onChange: (next: RegionFilter) => void;
}) {
    return <SegmentedSwitcher value={region} options={OPTIONS} onChange={onChange} />;
}
