import React, { useMemo, useState } from 'react';
import { Calendar, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VehicleCategory } from '../types';
import { VehicleCard } from '../components/VehicleCard';

export function FleetPage() {
  const { vehicles, isVehicleAvailable } = useApp();
  const [category, setCategory] = useState<'Semua' | VehicleCategory>('Semua');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'capacity-desc' | 'fuel-desc'>('popular');
  const [checkStart, setCheckStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [checkEnd, setCheckEnd] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });

  const filtered = useMemo(() => {
    return vehicles
      .filter((v) => {
        if (category !== 'Semua' && v.category !== category) return false;
        if (
          query.trim() &&
          !`${v.name} ${v.brand} ${v.category}`.toLowerCase().includes(query.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.pricePerDay - b.pricePerDay;
        if (sortBy === 'capacity-desc') return b.capacity - a.capacity;
        if (sortBy === 'fuel-desc') return b.fuelRatioKmPerL - a.fuelRatioKmPerL;
        return Number(Boolean(b.popular)) - Number(Boolean(a.popular));
      });
  }, [vehicles, category, query, sortBy]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Katalog Armada Bus Banter
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Seluruh unit PT. Banter Sarana Prima lengkap dengan kapasitas, rasio BBM, dan cek tanggal anti-bentrok.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari armada (mis. JB3, Medium, HiAce)..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm outline-none focus:border-red-400 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 md:col-span-4">
            <Calendar className="h-4 w-4 shrink-0 text-red-500" />
            <input
              type="date"
              value={checkStart}
              onChange={(e) => setCheckStart(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none"
              aria-label="Tanggal mulai"
            />
            <span className="text-slate-400">–</span>
            <input
              type="date"
              value={checkEnd}
              min={checkStart}
              onChange={(e) => setCheckEnd(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none"
              aria-label="Tanggal selesai"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="cursor-pointer rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 outline-none md:col-span-3"
          >
            <option value="popular">Urutkan: Rekomendasi</option>
            <option value="price-asc">Tarif: Terendah dulu</option>
            <option value="capacity-desc">Kapasitas: Terbesar dulu</option>
            <option value="fuel-desc">BBM: Paling irit (km/L)</option>
          </select>
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pt-1">
          {(['Semua', 'Big Bus', 'Medium Bus', 'Minibus', 'Van'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
                category === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Tidak ada armada yang cocok dengan pencarian Anda.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((veh) => (
            <VehicleCard
              key={veh.id}
              vehicle={veh}
              available={isVehicleAvailable(veh.id, checkStart, checkEnd)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
