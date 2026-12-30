import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

export default function Home() {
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
        </AppLayout>
    );
}
