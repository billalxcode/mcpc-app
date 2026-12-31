import { Head } from '@inertiajs/react';
import Button from '@/Components/atoms/Button';
import GlowIconBadge from '@/Components/atoms/GlowIconBadge';
import Icon from '@/Components/atoms/Icon';
import LogoMark from '@/Components/atoms/LogoMark';
import Pill from '@/Components/atoms/Pill';
import SurfaceCard from '@/Components/atoms/SurfaceCard';
import MajalengkaBadge from '@/Components/ui/MajalengkaBadge';
import AppLayout from '@/Layouts/AppLayout';
import { formatDateTime } from '@/utils/format';

interface CertificateDetail {
    certificate_code: string;
    final_score: number;
    issued_at: string | null;
    recipient: {
        name: string;
        username: string;
        institution: string | null;
        city: string | null;
        is_majalengka_verified: boolean;
    };
    course: {
        slug: string;
        title: string;
    };
}

export default function Certificate({ certificate }: { certificate: CertificateDetail }) {
    const location = [certificate.recipient.institution, certificate.recipient.city].filter(Boolean).join(', ');

    return (
        <AppLayout>
            <Head title={`Sertifikat: ${certificate.course.title}`} />
            <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                    <Button variant="outline" size="sm" href={`/courses/${certificate.course.slug}`}>
                        <Icon name="arrow-left" className="h-3.5 w-3.5" />
                        <span>Kembali ke Kursus</span>
                    </Button>
                    <Button variant="obsidian" size="sm" onClick={() => window.print()}>
                        <span>Cetak / Simpan PDF</span>
                    </Button>
                </div>

                <SurfaceCard className="space-y-8 border border-[#EAECEF] p-8 sm:p-12">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAECEF] pb-6">
                        <LogoMark />
                        <Pill tone="emerald">Sertifikat Kelulusan Resmi</Pill>
                    </div>

                    <div className="space-y-3">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#5E626A]">Diberikan Kepada</div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#141416] sm:text-4xl">
                                {certificate.recipient.name}
                            </h1>
                            <MajalengkaBadge verified={certificate.recipient.is_majalengka_verified} />
                        </div>
                        <div className="font-mono text-xs text-[#5E626A]">
                            @{certificate.recipient.username}{location ? `, ${location}` : ''}
                        </div>
                    </div>

                    <div className="rounded-2xl bg-[#F6F7F9] p-6">
                        <div className="flex items-start gap-4">
                            <GlowIconBadge icon="trophy" tone="emerald" />
                            <div className="space-y-1.5">
                                <div className="text-xs text-[#5E626A]">Telah menyelesaikan seluruh materi, latihan, dan evaluasi pada kursus</div>
                                <div className="text-xl font-medium text-[#141416]">{certificate.course.title}</div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 border-t border-[#EAECEF] pt-6 sm:grid-cols-3">
                        <div>
                            <div className="text-[11px] font-medium text-[#5E626A]">Skor Rata-rata Akhir</div>
                            <div className="mt-1 font-mono text-lg font-semibold text-[#0A7A22] tabular-kpi">{certificate.final_score}/100</div>
                        </div>
                        <div>
                            <div className="text-[11px] font-medium text-[#5E626A]">Tanggal Terbit</div>
                            <div className="mt-1 text-sm font-medium text-[#141416] tabular-kpi">
                                {certificate.issued_at ? formatDateTime(certificate.issued_at) : '-'}
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] font-medium text-[#5E626A]">Kode Verifikasi</div>
                            <div className="mt-1 font-mono text-xs font-semibold text-[#141416]">{certificate.certificate_code}</div>
                        </div>
                    </div>
                </SurfaceCard>
            </div>
        </AppLayout>
    );
}
