import React from 'react';
import { CheckCircle2, MapPin, MessageCircle, Printer, X } from 'lucide-react';
import { Booking } from '../types';
import { useApp } from '../context/AppContext';
import { buildWhatsAppLink, formatDateID, formatDuration, formatIDR } from '../lib/format';

export function InvoiceModal({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  const { vehicles, drivers, settings } = useApp();
  if (!booking) return null;

  const vehicle = vehicles.find((v) => v.id === booking.vehicleId);
  const driver = drivers.find((d) => d.id === booking.assignedDriverId);
  const conductor = drivers.find((d) => d.id === booking.assignedConductorId);

  const waMsg = `Halo Bus Banter Garut, saya konfirmasi booking kode *${booking.code}*.\nNama: ${booking.customerName}\nArmada: ${vehicle?.name}\nLayanan: ${booking.serviceType}\nTanggal: ${formatDateID(booking.pickupDate)} - ${formatDateID(booking.returnDate)}\nRute: ${booking.pickupStop.label} → ${booking.destinationStop.label}\nEstimasi Jarak: ${booking.estimate.totalDistanceKm} km\nEstimasi BBM: ${booking.estimate.fuelLiters} L (${formatIDR(booking.estimate.fuelCost)})\nTotal Estimasi: ${formatIDR(booking.estimate.totalPrice)}\nDP (30%): ${formatIDR(booking.estimate.dpAmount)}`;

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-sm sm:p-4">
      <div className="animate-fade-up print-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="no-print absolute top-4 right-4 flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" /> Cetak / PDF
          </button>
          <button
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
            aria-label="Tutup invoice"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Letterhead */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start">
          <div className="flex flex-col items-start gap-2">
            <img
              src="/images/logo-banter.png"
              alt="Logo PT. Banter Sarana Prima"
              className="h-11 w-auto object-contain"
            />
            <p className="max-w-xs text-[11px] leading-relaxed text-slate-500">
              {settings.address} · WA {settings.phoneDisplay}
            </p>
          </div>
          <div className="sm:text-right sm:pr-24">
            <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              E-Invoice Pemesanan
            </div>
            <div className="text-lg font-extrabold text-slate-900">{booking.code}</div>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" /> {booking.status}
            </span>
          </div>
        </div>

        {/* Customer & Fleet Info */}
        <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-[11px] font-bold tracking-wide text-slate-400 uppercase">
              Data Pemesan
            </div>
            <div className="mt-1 font-bold text-slate-900">{booking.customerName}</div>
            <div className="text-xs text-slate-600">{booking.customerPhone}</div>
            <div className="text-xs text-slate-600">{booking.customerEmail}</div>
            <div className="mt-2 inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-xs">
              Layanan: {booking.serviceType}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-[11px] font-bold tracking-wide text-slate-400 uppercase">
              Armada &amp; Kru
            </div>
            <div className="mt-1 font-bold text-slate-900">
              {vehicle?.name} ({vehicle?.plateNumber})
            </div>
            <div className="text-xs text-slate-600">
              {formatDateID(booking.pickupDate)} s.d. {formatDateID(booking.returnDate)} ({booking.estimate.days} hari)
            </div>
            <div className="mt-2 text-xs text-slate-600">
              Driver: <strong className="text-slate-900">{driver ? driver.name : 'Menunggu penugasan'}</strong>
              {conductor ? ` · Kondektur: ${conductor.name}` : ''}
            </div>
          </div>
        </div>

        {/* Route Summary */}
        <div className="mt-4 rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <MapPin className="h-4 w-4 text-red-500" />
            Rute {booking.roundTrip ? 'Pulang-Pergi (PP)' : 'Sekali Jalan'}
          </div>
          <div className="mt-2 space-y-1 text-xs text-slate-600">
            <div>Jemput: <strong className="text-slate-800">{booking.pickupStop.label}</strong></div>
            {booking.waypoints.length > 0 && (
              <div>
                Singgah: <strong className="text-slate-800">{booking.waypoints.map((w) => w.label).join(' → ')}</strong>
              </div>
            )}
            <div>Tujuan: <strong className="text-slate-800">{booking.destinationStop.label}</strong></div>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 border-t border-slate-100 pt-2.5 text-xs">
            <span>Total Jarak (+{booking.estimate.bufferPercent}% buffer): <strong>{booking.estimate.totalDistanceKm} km</strong></span>
            <span>Estimasi Durasi: <strong>{formatDuration(booking.estimate.estimatedMinutes)}</strong></span>
            <span>BBM ({booking.estimate.fuelType}): <strong>{booking.estimate.fuelLiters} Liter</strong></span>
          </div>
        </div>

        {/* Breakdown Table */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Komponen Biaya</th>
                <th className="px-4 py-2.5 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              <tr>
                <td className="px-4 py-2.5 text-slate-700">
                  Sewa Unit ({vehicle?.name} × {booking.estimate.days} hari)
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                  {formatIDR(booking.estimate.vehicleSubtotal)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-slate-700">
                  Estimasi {booking.estimate.fuelType} ({booking.estimate.fuelLiters} L × {formatIDR(booking.estimate.fuelPricePerLiter)})
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                  {formatIDR(booking.estimate.fuelCost)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-slate-700">
                  Uang Jalan / Makan Kru ({booking.estimate.days} hari)
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                  {formatIDR(booking.estimate.crewAllowance)}
                </td>
              </tr>
              {booking.estimate.tollParkingEstimate > 0 && (
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">Estimasi Tol &amp; Parkir</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                    {formatIDR(booking.estimate.tollParkingEstimate)}
                  </td>
                </tr>
              )}
              {booking.estimate.highSeasonMarkupAmount > 0 && (
                <tr>
                  <td className="px-4 py-2.5 text-amber-700">
                    Penyesuaian High Season (+{booking.estimate.highSeasonMarkupPercent}%)
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-amber-700">
                    {formatIDR(booking.estimate.highSeasonMarkupAmount)}
                  </td>
                </tr>
              )}
              <tr className="bg-slate-900 text-white">
                <td className="px-4 py-3 font-bold">Total Estimasi Harga</td>
                <td className="px-4 py-3 text-right text-base font-extrabold">
                  {formatIDR(booking.estimate.totalPrice)}
                </td>
              </tr>
              <tr className="bg-red-50 text-red-700">
                <td className="px-4 py-2.5 text-xs font-bold">Minimum DP (30%) via {booking.paymentMethod}</td>
                <td className="px-4 py-2.5 text-right font-extrabold">
                  {formatIDR(booking.estimate.dpAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[11px] text-slate-500">
          Pembayaran transfer: <strong>{settings.bankAccountInfo}</strong>. Estimasi BBM akan
          direkonsiliasi dengan struk aktual pasca-perjalanan.
        </p>

        <div className="no-print mt-5 flex flex-wrap gap-3">
          <a
            href={buildWhatsAppLink(settings.whatsapp, waMsg)}
            target="_blank"
            rel="noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> Kirim Konfirmasi via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
