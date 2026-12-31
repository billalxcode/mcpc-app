import SurfaceCard from '@/Components/atoms/SurfaceCard';
import type { SponsorItem } from '@/types/course';

export default function SponsorsBentoSection({ sponsors }: { sponsors: SponsorItem[] }) {
    if (sponsors.length === 0) {
        return null;
    }

    return (
        <SurfaceCard className="mt-2">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#767A82]">
                    Partner dan Sponsor Daerah
                </p>
                <div className="flex flex-wrap items-center gap-3">
                    {sponsors.map((sponsor) => (
                        <a
                            key={sponsor.id}
                            href={sponsor.website_url ?? '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-4 py-2 text-xs font-semibold text-[#141416] transition hover:border-[#141416]"
                        >
                            {sponsor.logo_url && (
                                <img src={sponsor.logo_url} alt={sponsor.name} width={20} height={20} className="h-5 w-auto object-contain" />
                            )}
                            <span>{sponsor.name}</span>
                        </a>
                    ))}
                </div>
            </div>
        </SurfaceCard>
    );
}
