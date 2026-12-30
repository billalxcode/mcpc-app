import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface SponsorItem {
    id: number;
    name: string;
    logo_url: string | null;
    website_url: string | null;
    tier: string;
}

export default function Home({ sponsors = [] }: { sponsors?: SponsorItem[] }) {
    return (
        <AppLayout>
            <Head title="Beranda" />

            <section className="border-b border-slate-200 bg-white">
                <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
                    <div className="max-w-3xl">
                        <p className="mb-3 inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                            Majalengka Competitive Programming Contests
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                            Belajar Algoritma, Latihan Soal, dan Ikuti Kontes
                            Pemrograman Kompetitif.
                        </h1>
                        <p className="mt-4 text-base leading-relaxed text-slate-600">
                            Platform terbuka bagi mahasiswa, pelajar, dan
                            komunitas di Majalengka serta seluruh Indonesia.
                            Mendukung format kontes ICPC maupun IOI/OSN
                            berbasis subtask.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link
                                href="/courses"
                                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Mulai Belajar
                            </Link>
                            <Link
                                href="/problems"
                                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Jelajahi Soal
                            </Link>
                            <Link
                                href="/contests"
                                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Lihat Kontes
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
                <div className="grid gap-6 md:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="text-base font-semibold text-slate-900">
                            Kurikulum Terstruktur
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Materi pemrograman dasar hingga algoritma kompetitif
                            yang disusun berjenjang dengan soal latihan di
                            setiap bab.
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="text-base font-semibold text-slate-900">
                            Arsip Soal &amp; Grader C++
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Kirim solusi langsung dari editor web dan dapatkan
                            evaluasi real-time dengan sandbox terisolasi.
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="text-base font-semibold text-slate-900">
                            Kontes &amp; Ranking Regional
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Ikuti kontes berkala dengan live scoreboard dan
                            filter peringkat khusus peserta terverifikasi
                            Majalengka.
                        </p>
                    </div>
                </div>
            </section>

            {sponsors.length > 0 && (
                <section className="border-t border-slate-200 bg-white py-10">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6">
                        <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Didukung Oleh Partner &amp; Sponsor Daerah
                        </p>
                        <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
                            {sponsors.map((sponsor) => (
                                <a
                                    key={sponsor.id}
                                    href={sponsor.website_url ?? '#'}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-blue-300"
                                >
                                    {sponsor.logo_url && (
                                        <img
                                            src={sponsor.logo_url}
                                            alt={sponsor.name}
                                            className="h-6 w-auto object-contain"
                                        />
                                    )}
                                    <span>{sponsor.name}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </AppLayout>
    );
}
