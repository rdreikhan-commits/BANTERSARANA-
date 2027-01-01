import React, { useState } from 'react';
import {
  ArrowRight,
  Bus,
  Calculator,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Fuel,
  MapPin,
  Quote,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { POOL_STOP, POPULAR_DESTINATIONS, POPULAR_PICKUPS, SERVICE_TYPES } from '../data/seed';
import { VehicleCategory } from '../types';
import { VehicleCard } from '../components/VehicleCard';
import { formatIDR } from '../lib/format';

export function HomePage() {
  const { vehicles, articles, settings, setPage, openCalculatorWith } = useApp();
  const [quickPickupId, setQuickPickupId] = useState(POPULAR_PICKUPS[0].id);
  const [quickDestId, setQuickDestId] = useState(POPULAR_DESTINATIONS[0].id);
  const [quickPickupDate, setQuickPickupDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [quickReturnDate, setQuickReturnDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [activeCat, setActiveCat] = useState<'Semua' | VehicleCategory>('Semua');

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const pickup = POPULAR_PICKUPS.find((p) => p.id === quickPickupId) ?? POOL_STOP;
    const dest = POPULAR_DESTINATIONS.find((d) => d.id === quickDestId) ?? POPULAR_DESTINATIONS[0];
    openCalculatorWith({
      pickupStop: pickup,
      destinationStop: dest,
      pickupDate: quickPickupDate,
      returnDate: quickReturnDate < quickPickupDate ? quickPickupDate : quickReturnDate,
    });
  };

  const categories: { id: 'Semua' | VehicleCategory; label: string; count: number; img: string }[] = [
    { id: 'Semua', label: 'Semua Armada', count: vehicles.length, img: '/images/big-bus-hdd-jb3.jpg' },
    { id: 'Big Bus', label: 'Big Bus', count: vehicles.filter((v) => v.category === 'Big Bus').length, img: '/images/big-bus-jb2.jpg' },
    { id: 'Medium Bus', label: 'Medium Bus', count: vehicles.filter((v) => v.category === 'Medium Bus').length, img: '/images/medium-bus.jpg' },
    { id: 'Minibus', label: 'Coaster & Elf', count: vehicles.filter((v) => v.category === 'Minibus').length, img: '/images/coaster.jpg' },
    { id: 'Van', label: 'HiAce', count: vehicles.filter((v) => v.category === 'Van').length, img: '/images/toyota-hi-ace.jpg' },
  ];

  const displayedVehicles =
    activeCat === 'Semua' ? vehicles.slice(0, 4) : vehicles.filter((v) => v.category === activeCat);

  const activeFuelPrice =
    settings.activeFuelType === 'BBM Subsidi' ? settings.fuelSubsidiPrice : settings.dexlitePrice;

  return (
    <div className="space-y-14 pb-8 sm:space-y-20">
      {/* HERO SECTION — Airy desktop layout matching "Anti" ref + crisp coral CTA from mobile refs */}
      <section className="relative overflow-hidden bg-white pt-8 pb-6 sm:pt-12 lg:pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-3.5 py-1 text-xs font-bold text-red-600">
              <Sparkles className="h-3.5 w-3.5" />
              Bus Pariwisata Resmi Garut · Sejak 1989
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Sewa Bus &amp; Armada Wisata{' '}
              <span className="text-red-500">Aman, Nyaman,</span>{' '}
              <span className="text-blue-700">Transparan.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
              Pilih unit PT. Banter Sarana Prima, pin rute di peta interaktif, dan dapatkan estimasi
              jarak tempuh serta biaya BBM otomatis sebelum booking.
            </p>
          </div>

          {/* Floating Search / Quick Estimate Card */}
          <form
            onSubmit={handleQuickSearch}
            className="relative z-10 mx-auto mt-8 max-w-5xl rounded-3xl border border-slate-200/80 bg-white p-3 shadow-xl shadow-slate-900/5 sm:p-4"
          >
            <div className="grid gap-3 md:grid-cols-12 md:items-center">
              <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50 px-3.5 py-2.5 md:col-span-3">
                <MapPin className="h-4 w-4 shrink-0 text-slate-900" />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                    Berangkat Dari
                  </div>
                  <select
                    value={quickPickupId}
                    onChange={(e) => setQuickPickupId(e.target.value)}
                    className="w-full cursor-pointer truncate bg-transparent text-xs font-bold text-slate-900 outline-none sm:text-sm"
                  >
                    {POPULAR_PICKUPS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label.replace('Pool Bus Banter, Jl. Terusan Pembangunan No. 56, ', 'Pool Garut — ')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50 px-3.5 py-2.5 md:col-span-3">
                <MapPin className="h-4 w-4 shrink-0 text-red-500" />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                    Tujuan
                  </div>
                  <select
                    value={quickDestId}
                    onChange={(e) => setQuickDestId(e.target.value)}
                    className="w-full cursor-pointer truncate bg-transparent text-xs font-bold text-slate-900 outline-none sm:text-sm"
                  >
                    {POPULAR_DESTINATIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50 px-3.5 py-2.5 md:col-span-2">
                <Calendar className="h-4 w-4 shrink-0 text-slate-500" />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                    Tgl Berangkat
                  </div>
                  <input
                    type="date"
                    value={quickPickupDate}
                    onChange={(e) => setQuickPickupDate(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50 px-3.5 py-2.5 md:col-span-2">
                <CalendarCheck className="h-4 w-4 shrink-0 text-slate-500" />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                    Tgl Pulang
                  </div>
                  <input
                    type="date"
                    value={quickReturnDate}
                    min={quickPickupDate}
                    onChange={(e) => setQuickReturnDate(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex h-full min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-red-500/25 transition hover:bg-red-600 md:col-span-2"
              >
                <span>Cek Biaya</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Hero Coach Showcase */}
          <div className="relative -mt-4 overflow-hidden rounded-3xl sm:-mt-6">
            <img
              src="/images/hero-bus.jpg"
              alt="Big Bus HDD JB3 PT. Banter Sarana Prima Garut"
              className="h-56 w-full object-cover object-center sm:h-80 lg:h-[400px]"
            />
            <div className="hero-mask-gradient pointer-events-none absolute inset-0" />
          </div>

          {/* 4-Column Trust Strip (inspired by "Anti" ref) */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              { icon: Bus, title: `${vehicles.length} Unit Armada`, desc: 'Big Bus, Medium, Coaster, Elf & HiAce' },
              {
                icon: Fuel,
                title: 'Estimasi BBM Otomatis',
                desc: `Acuan ${settings.activeFuelType} ${formatIDR(activeFuelPrice)}/L`,
              },
              { icon: ShieldCheck, title: 'Anti-Bentrok Jadwal', desc: 'Cek ketersediaan tanggal real-time' },
              { icon: CheckCircle2, title: '10 Jenis Layanan', desc: 'Wisata, Ziarah, Study Tour & Bandara' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">{item.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{item.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BROWSE BY CATEGORY (matches both mobile Vyoka & desktop Anti refs) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Pilih Kategori Armada
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Sesuaikan kapasitas kursi dengan jumlah rombongan perjalanan Anda.
            </p>
          </div>
          <button
            onClick={() => setPage('fleet')}
            className="hidden cursor-pointer items-center gap-1 text-sm font-bold text-red-500 hover:text-red-600 sm:inline-flex"
          >
            Lihat semua <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-5 sm:overflow-visible">
          {categories.map((cat) => {
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`min-w-[140px] cursor-pointer rounded-2xl border p-3 text-left transition sm:min-w-0 ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                }`}
              >
                <div className={`overflow-hidden rounded-xl ${active ? 'bg-white/10' : 'studio-card-img'}`}>
                  <img src={cat.img} alt={cat.label} className="h-16 w-full object-contain p-1" />
                </div>
                <div className="mt-2.5 text-sm font-extrabold">{cat.label}</div>
                <div className={`text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                  {cat.count} unit tersedia
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {displayedVehicles.map((veh) => (
            <VehicleCard key={veh.id} vehicle={veh} />
          ))}
        </div>
      </section>

      {/* DARK SPOTLIGHT BANNER (matches both mobile ref dark card & desktop "Special Offer") */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#0F172A] text-white shadow-xl">
          <img
            src="/images/banner-wisata.jpg"
            alt="Perjalanan wisata malam bersama Bus Banter"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#0F172A]/85 to-transparent" />
          <div className="relative z-10 max-w-xl px-6 py-10 sm:px-12 sm:py-14">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-3 py-1 text-[11px] font-bold">
              <Calculator className="h-3.5 w-3.5" /> Fitur Unggulan
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
              Hitung Jarak &amp; BBM Secara Transparan
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Mendukung multi-titik singgah untuk agenda Wisata &amp; Ziarah Wali Songo. Sistem
              menghitung jarak PP + buffer {settings.routeBufferPercent}% rute lokal dan konsumsi
              BBM per armada secara otomatis.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => setPage('calculator')}
                className="flex cursor-pointer items-center gap-2 rounded-full bg-red-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/30 transition hover:bg-red-600"
              >
                <span>Buka Peta &amp; Kalkulator</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage('about')}
                className="cursor-pointer rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Profil Perusahaan
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — 4 Numbered Steps (matches desktop "Anti" ref) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Cara Pesan Armada
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Empat langkah cepat tanpa perlu menunggu balasan manual untuk mengetahui estimasi biaya.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { num: '01', title: 'Pilih Rute di Peta', desc: 'Tentukan titik jemput, destinasi, dan tambahan titik singgah.' },
            { num: '02', title: 'Pilih Armada', desc: 'Filter kapasitas kursi sesuai kebutuhan rombongan Anda.' },
            { num: '03', title: 'Cek Estimasi BBM', desc: 'Lihat rincian sewa, liter BBM, uang jalan kru, dan DP 30%.' },
            { num: '04', title: 'Konfirmasi & Jalan', desc: 'Dapatkan E-Invoice, pelacakan status, dan kru berpengalaman.' },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:border-red-200 hover:shadow-md"
            >
              <span className="text-xs font-extrabold tracking-widest text-red-500">
                {step.num}
              </span>
              <h3 className="mt-3 text-base font-extrabold text-slate-900">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10 LAYANAN & TESTIMONI */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7 sm:p-8">
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              10 Kategori Layanan Resmi
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Siap melayani perjalanan dalam &amp; luar kota sesuai kebutuhan instansi, sekolah, dan keluarga.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {SERVICE_TYPES.map((srv) => (
                <button
                  key={srv}
                  onClick={() => openCalculatorWith({ serviceType: srv })}
                  className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                >
                  {srv}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-blue-700 to-slate-900 p-6 text-white shadow-lg lg:col-span-5 sm:p-8">
            <div>
              <Quote className="h-8 w-8 text-blue-300" />
              <p className="mt-4 text-base leading-relaxed font-medium text-blue-50">
                &ldquo;Bus bersih, AC dingin, karaoke aktif, dan estimasi biaya BBM langsung jelas
                di awal. Rombongan study tour kami sangat puas.&rdquo;
              </p>
            </div>
            <div className="mt-6 border-t border-white/15 pt-4">
              <div className="text-sm font-extrabold">Bapak Hendra Wijaya</div>
              <div className="text-xs text-blue-200">Panitia Study Tour · Garut – Bandung</div>
            </div>
          </div>
        </div>
      </section>

      {/* ARTIKEL WISATA GARUT */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Inspirasi Destinasi &amp; Berita
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Klik &ldquo;Pesan Trip ke Sini&rdquo; untuk langsung mengisi rute tujuan di kalkulator.
            </p>
          </div>
          <button
            onClick={() => setPage('articles')}
            className="hidden cursor-pointer items-center gap-1 text-sm font-bold text-red-500 hover:text-red-600 sm:inline-flex"
          >
            Semua artikel <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {articles.slice(0, 3).map((art) => (
            <article
              key={art.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition hover:shadow-md"
            >
              <img src={art.image} alt={art.title} className="h-44 w-full object-cover" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-[11px] font-bold text-red-500">
                  <span>{art.category}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-400">{art.readTime}</span>
                </div>
                <h3 className="mt-2 text-base font-extrabold text-slate-900">{art.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {art.excerpt}
                </p>
                <div className="mt-auto pt-4">
                  <button
                    onClick={() =>
                      openCalculatorWith({
                        destinationStop: art.destinationPreset ?? POPULAR_DESTINATIONS[0],
                        serviceType: 'Wisata',
                      })
                    }
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-slate-100 py-2.5 text-xs font-bold text-slate-900 transition hover:bg-red-500 hover:text-white"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Pesan Trip ke Sini</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
