import React, { useMemo, useState } from 'react';
import { FileText, MapPin, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Booking, BookingStatus } from '../types';
import { formatDateID, formatIDR } from '../lib/format';
import { InvoiceModal } from '../components/InvoiceModal';

const STATUS_FLOW: BookingStatus[] = [
  'Menunggu Verifikasi',
  'DP Diterima',
  'Unit & Driver Ditugaskan',
  'Berjalan',
  'Selesai',
];

function badgeClass(status: BookingStatus) {
  switch (status) {
    case 'Menunggu Verifikasi':
      return 'bg-amber-100 text-amber-800';
    case 'DP Diterima':
      return 'bg-sky-100 text-sky-700';
    case 'Unit & Driver Ditugaskan':
      return 'bg-indigo-100 text-indigo-700';
    case 'Berjalan':
      return 'bg-blue-100 text-blue-700';
    case 'Selesai':
      return 'bg-emerald-100 text-emerald-700';
    default:
      return 'bg-slate-200 text-slate-600';
  }
}

export function BookingsPage() {
  const { bookings, vehicles, drivers } = useApp();
  const [query, setQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'Semua' | BookingStatus>('Semua');
  const [selectedInvoice, setSelectedInvoice] = useState<Booking | null>(null);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (filterStatus !== 'Semua' && b.status !== filterStatus) return false;
      if (
        query.trim() &&
        !`${b.code} ${b.customerName} ${b.destinationStop.label}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, query, filterStatus]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Lacak Pesanan &amp; E-Invoice
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pantau progres pemesanan dari verifikasi DP hingga armada tiba kembali di pool.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode booking, nama pemesan, atau tujuan..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm outline-none focus:border-red-400 focus:bg-white"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
          className="cursor-pointer rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 outline-none"
        >
          <option value="Semua">Semua Status</option>
          {STATUS_FLOW.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            Belum ada pesanan yang sesuai.
          </div>
        ) : (
          filtered.map((bk) => {
            const veh = vehicles.find((v) => v.id === bk.vehicleId);
            const drv = drivers.find((d) => d.id === bk.assignedDriverId);
            const stepIdx = STATUS_FLOW.indexOf(bk.status);

            return (
              <div
                key={bk.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-slate-900">
                        {bk.code}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeClass(bk.status)}`}>
                        {bk.status}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {bk.serviceType}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
                      {bk.customerName}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>{veh?.name}</span>
                      <span>
                        {formatDateID(bk.pickupDate)} – {formatDateID(bk.returnDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-red-500" />
                        {bk.destinationStop.label}
                      </span>
                      {drv && <span>Driver: <strong className="text-slate-700">{drv.name}</strong></span>}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="text-left sm:text-right">
                      <div className="text-[11px] text-slate-400">
                        {bk.estimate.totalDistanceKm} km · {bk.estimate.fuelLiters} L BBM
                      </div>
                      <div className="text-lg font-extrabold text-slate-900">
                        {formatIDR(bk.estimate.totalPrice)}
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedInvoice(bk)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-500"
                    >
                      <FileText className="h-3.5 w-3.5" /> E-Invoice
                    </button>
                  </div>
                </div>

                {/* Progress Timeline */}
                {bk.status !== 'Dibatalkan' && (
                  <div className="mt-5 grid grid-cols-5 gap-1.5 border-t border-slate-100 pt-4">
                    {STATUS_FLOW.map((st, idx) => {
                      const done = stepIdx >= idx;
                      return (
                        <div key={st} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              done ? 'bg-red-500' : 'bg-slate-200'
                            }`}
                          />
                          <div
                            className={`hidden text-[10px] font-semibold sm:block ${
                              done ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {st}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <InvoiceModal booking={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
}
