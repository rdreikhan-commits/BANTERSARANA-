import React from 'react';
import { Award, CheckCircle2, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppLink } from '../lib/format';

export function AboutPage() {
  const { settings, setPage } = useApp();

  const timeline = [
    {
      year: '1989',
      title: 'Berdiri Sebagai Perusahaan Keluarga',
      desc: 'Dimulai dari angkutan reguler minibus Toyota Hi-Ace melayani trayek lokal Garut–Singajaya.',
    },
    {
      year: '2000',
      title: 'PO. Banter (Bandung Tertib)',
      desc: 'Mengembangkan layanan AKDP rute Bandung–Garut–Singajaya, Pameungpeuk, Tasikmalaya, dan Ciamis.',
    },
    {
      year: '2014 – Kini',
      title: 'PT. Banter Sarana Prima',
      desc: 'Berbadan hukum PT melayani trayek reguler lokal, AKDP, serta Angkutan Pariwisata resmi untuk dalam & luar kota.',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="p-6 sm:p-10 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
              <Award className="h-3.5 w-3.5" /> Sejak 1989 · Kabupaten Garut
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {settings.companyName}
            </h1>
            <p className="mt-2 text-sm font-semibold text-blue-700">
              Direktur Utama: {settings.directorName}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Kami berkomitmen menghadirkan layanan transportasi darat dan bus pariwisata yang
              aman, nyaman, bersih, dan terawat dengan dukungan kru profesional di Kabupaten Garut.
              Moto kami: <strong className="text-slate-900">&ldquo;{settings.motto}&rdquo;</strong>.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => setPage('calculator')}
                className="cursor-pointer rounded-full bg-red-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-600"
              >
                Hitung Estimasi Rute
              </button>
              <a
                href={buildWhatsAppLink(settings.whatsapp, 'Halo Bus Banter Garut, saya ingin informasi sewa armada.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" /> Hubungi WhatsApp
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/hero-bus.jpg"
              alt="Armada PT. Banter Sarana Prima"
              className="h-64 w-full object-cover lg:h-full"
            />
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Perjalanan Perusahaan</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {timeline.map((item) => (
            <div key={item.year} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <span className="text-sm font-extrabold text-red-500">{item.year}</span>
              <h3 className="mt-2 text-base font-extrabold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Visi & Misi */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl bg-[#0F172A] p-7 text-white shadow-lg">
          <ShieldCheck className="h-7 w-7 text-red-400" />
          <h2 className="mt-3 text-xl font-extrabold">Visi Kami</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            &ldquo;Terwujudnya perusahaan angkutan umum yang dapat memberikan pelayanan transportasi
            yang aman, nyaman dengan harga yang terjangkau di Kabupaten Garut.&rdquo;
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
          <h2 className="text-xl font-extrabold text-slate-900">Misi Kami</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {[
              'Menyediakan kendaraan yang andal, sehat, bersih, dan terawat dengan baik.',
              'Menyediakan kru yang profesional, ramah, beretika, jujur, ikhlas, tertib, dan berdisiplin tinggi.',
              'Menyediakan customer service dengan layanan prima: cepat, tepat, akurat, dan informatif.',
            ].map((m) => (
              <li key={m} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Lokasi Pool */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase">Pool &amp; Kantor Resmi</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">{settings.address}</div>
            <div className="text-xs text-slate-500">
              {settings.email} · {settings.phoneDisplay}
            </div>
          </div>
        </div>
        <a
          href="https://goo.gl/maps/etzfDqR9kDTU8vaA8"
          target="_blank"
          rel="noreferrer"
          className="shrink-0 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
        >
          Buka Google Maps
        </a>
      </div>
    </div>
  );
}
