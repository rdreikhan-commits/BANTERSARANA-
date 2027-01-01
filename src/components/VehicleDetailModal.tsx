import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Fuel,
  Gauge,
  Music2,
  ShieldCheck,
  Star,
  Users,
  Wallet,
  Wind,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatIDR } from '../lib/format';

/**
 * Vehicle Detail Modal inspired directly by mobile reference 2 (BMW M550i screen):
 * Large hero image, rating badge, trust/insurance card, 2x3 specifications grid,
 * sticky bottom price + coral-red "Hitung & Pesan ->" CTA button.
 */
export function VehicleDetailModal() {
  const { selectedVehicleId, setSelectedVehicleId, vehicles, openCalculatorWith, settings } = useApp();
  const vehicle = vehicles.find((v) => v.id === selectedVehicleId);

  if (!vehicle) return null;

  const activePrice =
    settings.activeFuelType === 'BBM Subsidi' ? settings.fuelSubsidiPrice : settings.dexlitePrice;

  return (
    <div className="no-print fixed inset-0 z-[65] flex items-end justify-center bg-slate-900/55 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="animate-fade-up relative flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Hero Studio Showcase */}
          <div className="studio-card-img relative px-5 pt-5 pb-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-sm">
                  {vehicle.category} · {vehicle.year}
                </span>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                  {vehicle.name}
                </h2>
                <p className="text-xs font-medium text-slate-500">
                  {vehicle.brand} · Plat {vehicle.plateNumber}
                </p>
              </div>
              <button
                onClick={() => setSelectedVehicleId(null)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white"
                aria-label="Tutup detail armada"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl">
              <img
                src={vehicle.image}
                alt={vehicle.name}
                className="h-52 w-full object-contain sm:h-60"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{vehicle.rating.toFixed(1)}</span>
                <span className="text-xs font-medium text-slate-500">
                  ({vehicle.reviewCount}+ perjalanan)
                </span>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  vehicle.status === 'Tersedia'
                    ? 'bg-emerald-100 text-emerald-700'
                    : vehicle.status === 'Berjalan'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                Status: {vehicle.status}
              </span>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            {/* Trust / Guarantee Card (like Co-operators Canada card in ref 2) */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">PT. Banter Sarana Prima</div>
                  <div className="text-xs text-slate-600">
                    Unit terawat resmi, kru berpengalaman &amp; surat jalan lengkap.
                  </div>
                </div>
              </div>
              <span className="hidden shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-sm sm:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" /> Siap Jalan
              </span>
            </div>

            {vehicle.maintenanceNote && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                Catatan Operasional: {vehicle.maintenanceNote}
              </div>
            )}

            {/* 2x3 Specifications Grid (signature layout of mobile ref 2) */}
            <div>
              <h3 className="mb-3 text-sm font-extrabold text-slate-900">Spesifikasi Armada</h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <Users className="h-4 w-4 text-red-500" />
                  <div className="mt-2 text-[11px] text-slate-500">Kapasitas</div>
                  <div className="text-sm font-extrabold text-slate-900">{vehicle.capacity} Kursi</div>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <Gauge className="h-4 w-4 text-red-500" />
                  <div className="mt-2 text-[11px] text-slate-500">Jumlah Set</div>
                  <div className="text-sm font-extrabold text-slate-900">{vehicle.seatSets} Set</div>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <Fuel className="h-4 w-4 text-red-500" />
                  <div className="mt-2 text-[11px] text-slate-500">Rasio BBM</div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {vehicle.fuelRatioKmPerL} km/L
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <Wind className="h-4 w-4 text-red-500" />
                  <div className="mt-2 text-[11px] text-slate-500">AC &amp; Kabin</div>
                  <div className="text-sm font-extrabold text-slate-900">AC Dingin</div>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <Music2 className="h-4 w-4 text-red-500" />
                  <div className="mt-2 text-[11px] text-slate-500">Hiburan</div>
                  <div className="text-sm font-extrabold text-slate-900">TV &amp; Karaoke</div>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <Wallet className="h-4 w-4 text-red-500" />
                  <div className="mt-2 text-[11px] text-slate-500">Uang Jalan Kru</div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {formatIDR(vehicle.crewAllowancePerDay)}/hr
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="mb-2 text-sm font-extrabold text-slate-900">Deskripsi Kondisi</h3>
              <p className="text-sm leading-relaxed text-slate-600">{vehicle.description}</p>
            </div>

            {/* Facilities */}
            <div>
              <h3 className="mb-2 text-sm font-extrabold text-slate-900">Fasilitas Termasuk</h3>
              <div className="flex flex-wrap gap-2">
                {vehicle.facilities.map((fac) => (
                  <span
                    key={fac}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    {fac}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-slate-400">
                *Estimasi BBM dihitung otomatis di kalkulator ({settings.activeFuelType}{' '}
                {formatIDR(activePrice)}/L).
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA Bar (matches mobile ref 2) */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div>
            <div className="text-[11px] font-medium text-slate-500">Tarif unit dasar</div>
            <div className="text-xl font-extrabold text-slate-900">
              {formatIDR(vehicle.pricePerDay)}
              <span className="text-xs font-medium text-slate-500"> /hari</span>
            </div>
          </div>
          <button
            onClick={() => {
              const id = vehicle.id;
              setSelectedVehicleId(null);
              openCalculatorWith({ vehicleId: id });
            }}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-red-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-500/25 transition hover:bg-red-600 active:scale-[0.98]"
          >
            <span>Hitung &amp; Pesan</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
