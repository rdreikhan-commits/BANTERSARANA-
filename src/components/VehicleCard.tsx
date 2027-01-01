import React from 'react';
import { ArrowRight, Fuel, Star, Users } from 'lucide-react';
import { Vehicle } from '../types';
import { formatIDR } from '../lib/format';
import { useApp } from '../context/AppContext';

export function VehicleCard({
  vehicle,
  available = true,
  compact = false,
}: {
  vehicle: Vehicle;
  available?: boolean;
  compact?: boolean;
}) {
  const { setSelectedVehicleId, openCalculatorWith } = useApp();

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
      {/* Studio Image Area */}
      <button
        onClick={() => setSelectedVehicleId(vehicle.id)}
        className="studio-card-img relative block cursor-pointer overflow-hidden px-4 pt-4 pb-2 text-left"
      >
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
          {vehicle.popular && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-red-500 shadow-xs">
              Populer
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold shadow-xs ${
              !available || vehicle.status === 'Servis'
                ? 'bg-amber-100 text-amber-800'
                : vehicle.status === 'Berjalan'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {vehicle.status === 'Servis'
              ? 'Perawatan'
              : !available
              ? 'Terjadwal'
              : vehicle.status}
          </span>
        </div>

        <img
          src={vehicle.image}
          alt={vehicle.name}
          className={`mx-auto w-full object-contain transition duration-300 group-hover:scale-[1.03] ${
            compact ? 'h-36' : 'h-44'
          }`}
        />
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-slate-400">
              {vehicle.category} · {vehicle.brand}
            </div>
            <h3 className="text-base font-extrabold tracking-tight text-slate-900">
              {vehicle.name}
            </h3>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {vehicle.rating.toFixed(1)}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
            <Users className="h-3.5 w-3.5 text-slate-500" />
            {vehicle.capacity} Kursi
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
            <Fuel className="h-3.5 w-3.5 text-red-500" />
            {vehicle.fuelRatioKmPerL} km/L
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-slate-100 pt-3.5 mt-4">
          <div>
            <div className="text-[10px] font-medium text-slate-400">Mulai dari</div>
            <div className="text-base font-extrabold text-slate-900">
              {formatIDR(vehicle.pricePerDay)}
              <span className="text-[11px] font-medium text-slate-500"> /hr</span>
            </div>
          </div>

          <button
            onClick={() => openCalculatorWith({ vehicleId: vehicle.id })}
            className="flex cursor-pointer items-center gap-1 rounded-full bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-red-500"
          >
            <span>Pesan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
