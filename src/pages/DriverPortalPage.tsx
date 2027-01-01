import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Fuel,
  MapPin,
  Navigation,
  Plus,
  Receipt,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TripExpense } from '../types';
import { formatDateID, formatIDR } from '../lib/format';

export function DriverPortalPage() {
  const {
    bookings,
    vehicles,
    drivers,
    expenses,
    currentUser,
    settings,
    updateBookingStatus,
    updateBookingChecklist,
    addExpense,
  } = useApp();

  const activeDriverId = currentUser.driverId ?? drivers[0]?.id;
  const activeDriver = drivers.find((d) => d.id === activeDriverId) ?? drivers[0];

  // Show assigned trips first, or allow driver to view all active ops trips for easy demo
  const assignedTrips = bookings.filter(
    (b) => b.status !== 'Dibatalkan' && (b.assignedDriverId === activeDriver?.id || b.status === 'Berjalan' || b.status === 'Unit & Driver Ditugaskan')
  );

  const [selectedTripId, setSelectedTripId] = useState<string>(assignedTrips[0]?.id ?? bookings[0]?.id ?? '');
  const selectedTrip = assignedTrips.find((b) => b.id === selectedTripId) ?? assignedTrips[0];
  const selectedVehicle = vehicles.find((v) => v.id === selectedTrip?.vehicleId);

  // Checklist Form
  const [odoStart, setOdoStart] = useState('');
  const [odoEnd, setOdoEnd] = useState('');
  const [fuelStart, setFuelStart] = useState('80');
  const [fuelEnd, setFuelEnd] = useState('40');
  const [condNote, setCondNote] = useState('');
  const [checkPhoto, setCheckPhoto] = useState<string | undefined>(undefined);

  // Expense Form
  const [expType, setExpType] = useState<TripExpense['type']>('BBM Aktual');
  const [expAmount, setExpAmount] = useState('');
  const [expLiters, setExpLiters] = useState('');
  const [expNote, setExpNote] = useState('');

  const tripExpenses = selectedTrip ? expenses.filter((e) => e.bookingId === selectedTrip.id) : [];

  const handleSaveChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrip) return;
    updateBookingChecklist(selectedTrip.id, {
      odometerStart: odoStart ? Number(odoStart) : selectedTrip.checklist?.odometerStart,
      odometerEnd: odoEnd ? Number(odoEnd) : selectedTrip.checklist?.odometerEnd,
      fuelLevelStart: Number(fuelStart),
      fuelLevelEnd: Number(fuelEnd),
      conditionNote: condNote || 'Unit siap jalan, rem/ban/AC dicek normal.',
      photoPreview: checkPhoto ?? selectedTrip.checklist?.photoPreview,
      checkedAt: new Date().toISOString(),
    });
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrip || !expAmount) return;
    addExpense({
      id: `exp-${Date.now()}`,
      bookingId: selectedTrip.id,
      type: expType,
      amount: Number(expAmount),
      liters: expType === 'BBM Aktual' && expLiters ? Number(expLiters) : undefined,
      note: expNote || `${expType} lapangan`,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setExpAmount('');
    setExpLiters('');
    setExpNote('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-[#0F172A] p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500 text-lg font-extrabold">
            {activeDriver?.avatarInitials ?? 'DR'}
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300">
              <Truck className="h-3.5 w-3.5" /> Portal Driver &amp; Kru Lapangan
            </div>
            <h1 className="text-xl font-extrabold">{activeDriver?.name ?? 'Driver Bus Banter'}</h1>
            <p className="text-xs text-slate-300">
              {activeDriver?.simType} · Pengalaman {activeDriver?.experienceYears} thn · Status: {activeDriver?.status}
            </p>
          </div>
        </div>
        <div className="rounded-2xl bg-white/10 px-4 py-3 text-xs">
          <div className="text-slate-300">Tugas Aktif</div>
          <div className="text-xl font-extrabold text-white">{assignedTrips.length} Trip</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Trip List */}
        <div className="space-y-3 lg:col-span-4">
          <h2 className="text-sm font-extrabold text-slate-900">Jadwal Tugas Harian</h2>
          {assignedTrips.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
              Belum ada tugas aktif. Tugaskan dari panel Admin.
            </div>
          ) : (
            assignedTrips.map((trip) => {
              const veh = vehicles.find((v) => v.id === trip.vehicleId);
              const active = trip.id === selectedTrip?.id;
              return (
                <button
                  key={trip.id}
                  onClick={() => setSelectedTripId(trip.id)}
                  className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-red-500 bg-red-50/40 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-slate-900">{trip.code}</span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                      {trip.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900">{trip.customerName}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {veh?.name} ({veh?.plateNumber}) · {formatDateID(trip.pickupDate)}
                  </div>
                  <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-red-600">
                    <MapPin className="h-3 w-3" /> {trip.destinationStop.label}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Trip Operations */}
        <div className="space-y-5 lg:col-span-8">
          {selectedTrip && (
            <>
              {/* Route & Quick Action Card */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-400">
                      {selectedTrip.code} · {selectedTrip.serviceType}
                    </div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {selectedTrip.customerName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Telp: <strong>{selectedTrip.customerPhone}</strong> · Armada:{' '}
                      <strong>{selectedVehicle?.name} ({selectedVehicle?.plateNumber})</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=${settings.poolLat},${settings.poolLng}&waypoints=${selectedTrip.pickupStop.lat},${selectedTrip.pickupStop.lng}&destination=${selectedTrip.destinationStop.lat},${selectedTrip.destinationStop.lng}&travelmode=driving`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      <Navigation className="h-3.5 w-3.5" /> Navigasi Google Maps
                    </a>
                    {selectedTrip.status !== 'Berjalan' && selectedTrip.status !== 'Selesai' && (
                      <button
                        onClick={() => updateBookingStatus(selectedTrip.id, 'Berjalan')}
                        className="cursor-pointer rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
                      >
                        Mulai Perjalanan
                      </button>
                    )}
                    {selectedTrip.status === 'Berjalan' && (
                      <button
                        onClick={() => updateBookingStatus(selectedTrip.id, 'Selesai')}
                        className="cursor-pointer rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Selesaikan Trip
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3.5 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-slate-400">Estimasi Jarak</span>
                    <div className="font-extrabold text-slate-900">
                      {selectedTrip.estimate.totalDistanceKm} km
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Estimasi BBM</span>
                    <div className="font-extrabold text-red-600">
                      {selectedTrip.estimate.fuelLiters} L ({formatIDR(selectedTrip.estimate.fuelCost)})
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-slate-400">Catatan Pemesan</span>
                    <div className="truncate font-semibold text-slate-700">
                      {selectedTrip.extraNotes || '-'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Checklist & Field Expenses */}
              <div className="grid gap-5 md:grid-cols-2">
                <form
                  onSubmit={handleSaveChecklist}
                  className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Checklist Unit &amp; BBM
                    </h3>
                    {selectedTrip.checklist?.checkedAt && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Tersimpan
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <input
                      type="number"
                      value={odoStart}
                      onChange={(e) => setOdoStart(e.target.value)}
                      placeholder={`Odo awal (${selectedTrip.checklist?.odometerStart ?? 'km'})`}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-red-400"
                    />
                    <input
                      type="number"
                      value={odoEnd}
                      onChange={(e) => setOdoEnd(e.target.value)}
                      placeholder="Odo akhir (km)"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-red-400"
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={fuelStart}
                      onChange={(e) => setFuelStart(e.target.value)}
                      placeholder="BBM Awal %"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-red-400"
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={fuelEnd}
                      onChange={(e) => setFuelEnd(e.target.value)}
                      placeholder="BBM Akhir %"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-red-400"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={condNote}
                    onChange={(e) => setCondNote(e.target.value)}
                    placeholder="Kondisi ban, rem, AC, kebersihan kabin..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-red-400"
                  />
                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-2 text-xs font-bold text-slate-600 hover:border-red-400">
                    <Camera className="h-3.5 w-3.5" />
                    <span>{checkPhoto ? 'Foto kondisi terlampir' : 'Upload foto kondisi/odometer'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const r = new FileReader();
                        r.onload = () => setCheckPhoto(String(r.result));
                        r.readAsDataURL(f);
                      }}
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-full bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-red-500"
                  >
                    Simpan Checklist
                  </button>
                </form>

                {/* Expense Logger */}
                <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                    <Receipt className="h-4 w-4 text-red-500" />
                    Laporan Pengeluaran Lapangan
                  </h3>
                  <form onSubmit={handleAddExpense} className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={expType}
                        onChange={(e) => setExpType(e.target.value as TripExpense['type'])}
                        className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-bold outline-none"
                      >
                        <option value="BBM Aktual">BBM Aktual</option>
                        <option value="Tol">Tol</option>
                        <option value="Parkir">Parkir</option>
                        <option value="Darurat">Biaya Darurat</option>
                      </select>
                      <input
                        type="number"
                        value={expAmount}
                        onChange={(e) => setExpAmount(e.target.value)}
                        placeholder="Nominal (Rp)"
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-red-400"
                        required
                      />
                    </div>
                    {expType === 'BBM Aktual' && (
                      <div className="flex items-center gap-2">
                        <Fuel className="h-4 w-4 text-red-500" />
                        <input
                          type="number"
                          step="0.1"
                          value={expLiters}
                          onChange={(e) => setExpLiters(e.target.value)}
                          placeholder="Jumlah liter BBM aktual"
                          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-red-400"
                        />
                      </div>
                    )}
                    <input
                      value={expNote}
                      onChange={(e) => setExpNote(e.target.value)}
                      placeholder="Keterangan (mis. SPBU Kadipaten)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-red-400"
                    />
                    <button
                      type="submit"
                      className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-full bg-red-500 py-2.5 text-xs font-bold text-white hover:bg-red-600"
                    >
                      <Plus className="h-3.5 w-3.5" /> Catat Struk
                    </button>
                  </form>

                  <div className="max-h-36 space-y-1.5 overflow-y-auto border-t border-slate-100 pt-2">
                    {tripExpenses.length === 0 ? (
                      <div className="text-[11px] text-slate-400">Belum ada struk dicatat.</div>
                    ) : (
                      tripExpenses.map((ex) => (
                        <div
                          key={ex.id}
                          className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-800">
                              {ex.type} {ex.liters ? `(${ex.liters} L)` : ''}
                            </div>
                            <div className="text-[10px] text-slate-500">{ex.note}</div>
                          </div>
                          <div className="font-extrabold text-slate-900">{formatIDR(ex.amount)}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
