import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  Fuel,
  Loader2,
  MapPin,
  MessageCircle,
  Plus,
  Route,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { POOL_STOP, POPULAR_DESTINATIONS, POPULAR_PICKUPS, SERVICE_TYPES } from '../data/seed';
import { Booking, RouteStop, ServiceType } from '../types';
import { calculateEstimate, fetchRoadRoute, geocodeSearch } from '../lib/calculator';
import { buildWhatsAppLink, formatDuration, formatIDR, generateBookingCode } from '../lib/format';
import { RouteMap } from '../components/RouteMap';
import { InvoiceModal } from '../components/InvoiceModal';

function tomorrowIso(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export function CalculatorBookingPage() {
  const {
    vehicles,
    settings,
    calcPrefill,
    setCalcPrefill,
    currentUser,
    addBooking,
    isVehicleAvailable,
    showToast,
  } = useApp();

  const [pickupStop, setPickupStop] = useState<RouteStop>(calcPrefill?.pickupStop ?? POOL_STOP);
  const [waypoints, setWaypoints] = useState<RouteStop[]>([]);
  const [destinationStop, setDestinationStop] = useState<RouteStop>(
    calcPrefill?.destinationStop ?? POPULAR_DESTINATIONS[0]
  );
  const [pinMode, setPinMode] = useState<'none' | 'pickup' | 'waypoint' | 'destination'>('none');

  const [vehicleId, setVehicleId] = useState<string>(calcPrefill?.vehicleId ?? vehicles[2]?.id ?? vehicles[0]?.id ?? '');
  const [serviceType, setServiceType] = useState<ServiceType>(calcPrefill?.serviceType ?? 'Wisata');
  const [pickupDate, setPickupDate] = useState<string>(calcPrefill?.pickupDate ?? tomorrowIso(1));
  const [returnDate, setReturnDate] = useState<string>(calcPrefill?.returnDate ?? tomorrowIso(2));
  const [roundTrip, setRoundTrip] = useState<boolean>(true);
  const [includeToll, setIncludeToll] = useState<boolean>(true);
  const [fuelTypeOverride, setFuelTypeOverride] = useState<'BBM Subsidi' | 'Dexlite'>(
    settings.activeFuelType
  );

  // Sync when navigated from Home / Fleet / Articles
  useEffect(() => {
    if (!calcPrefill) return;
    if (calcPrefill.pickupStop) setPickupStop(calcPrefill.pickupStop);
    if (calcPrefill.destinationStop) setDestinationStop(calcPrefill.destinationStop);
    if (calcPrefill.vehicleId) setVehicleId(calcPrefill.vehicleId);
    if (calcPrefill.serviceType) setServiceType(calcPrefill.serviceType);
    if (calcPrefill.pickupDate) setPickupDate(calcPrefill.pickupDate);
    if (calcPrefill.returnDate) setReturnDate(calcPrefill.returnDate);
    setCalcPrefill(null);
  }, [calcPrefill, setCalcPrefill]);

  // Keep local fuel toggle synced if admin changes global setting
  useEffect(() => {
    setFuelTypeOverride(settings.activeFuelType);
  }, [settings.activeFuelType]);

  // Routing State
  const [routeLoading, setRouteLoading] = useState(false);
  const [oneWayKm, setOneWayKm] = useState(0);
  const [oneWayMinutes, setOneWayMinutes] = useState(0);
  const [polyline, setPolyline] = useState<[number, number][]>([]);
  const [isFallback, setIsFallback] = useState(false);

  // Geocode Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<RouteStop[]>([]);
  const [searching, setSearching] = useState(false);

  // Customer Booking Form State
  const [customerName, setCustomerName] = useState(
    currentUser.name === 'Tamu Pelanggan' ? '' : currentUser.name
  );
  const [customerPhone, setCustomerPhone] = useState(
    currentUser.phone === '0812-3456-7890' ? '' : currentUser.phone
  );
  const [customerEmail, setCustomerEmail] = useState(
    currentUser.email === 'pelanggan@contoh.id' ? '' : currentUser.email
  );
  const [extraNotes, setExtraNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Booking['paymentMethod']>('QRIS');
  const [proofPreview, setProofPreview] = useState<string | undefined>(undefined);
  const [createdInvoice, setCreatedInvoice] = useState<Booking | null>(null);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === vehicleId) ?? vehicles[0],
    [vehicles, vehicleId]
  );

  // Fetch road route whenever stops change
  useEffect(() => {
    let cancelled = false;
    setRouteLoading(true);
    fetchRoadRoute([pickupStop, ...waypoints, destinationStop]).then((res) => {
      if (cancelled) return;
      setOneWayKm(res.distanceKm);
      setOneWayMinutes(res.durationMinutes);
      setPolyline(res.coordinates);
      setIsFallback(res.isFallback);
      setRouteLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [pickupStop, waypoints, destinationStop]);

  const estimate = useMemo(() => {
    if (!selectedVehicle) return null;
    return calculateEstimate({
      vehicle: selectedVehicle,
      oneWayKm,
      oneWayMinutes,
      roundTrip,
      pickupDate,
      returnDate: returnDate < pickupDate ? pickupDate : returnDate,
      includeTollEstimate: includeToll,
      settings,
      isFallbackRoute: isFallback,
      fuelTypeOverride,
    });
  }, [
    selectedVehicle,
    oneWayKm,
    oneWayMinutes,
    roundTrip,
    pickupDate,
    returnDate,
    includeToll,
    settings,
    isFallback,
    fuelTypeOverride,
  ]);

  const available = selectedVehicle
    ? isVehicleAvailable(selectedVehicle.id, pickupDate, returnDate < pickupDate ? pickupDate : returnDate)
    : false;

  const handleMapClick = (lat: number, lng: number) => {
    const newStop: RouteStop = {
      id: `pin-${Date.now()}`,
      label: `Titik Peta (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      lat,
      lng,
    };
    if (pinMode === 'pickup') setPickupStop(newStop);
    else if (pinMode === 'waypoint') setWaypoints((prev) => [...prev, newStop]);
    else if (pinMode === 'destination') setDestinationStop(newStop);
    setPinMode('none');
    showToast('Titik rute diperbarui dari peta');
  };

  const handleSearch = async () => {
    if (searchQuery.trim().length < 3) return;
    setSearching(true);
    const res = await geocodeSearch(searchQuery);
    setSearchResults(res);
    setSearching(false);
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProofPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle || !estimate) return;
    if (!available) {
      showToast('Armada tidak tersedia pada tanggal tersebut. Pilih unit atau tanggal lain.');
      return;
    }
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(),
      createdAt: new Date().toISOString().slice(0, 10),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      vehicleId: selectedVehicle.id,
      serviceType,
      pickupDate,
      returnDate: returnDate < pickupDate ? pickupDate : returnDate,
      pickupStop,
      waypoints,
      destinationStop,
      roundTrip,
      includeTollEstimate: includeToll,
      extraNotes: extraNotes.trim(),
      paymentMethod,
      paymentProofPreview: proofPreview,
      status: 'Menunggu Verifikasi',
      estimate,
    };
    addBooking(newBooking);
    setCreatedInvoice(newBooking);
  };

  const waSummary =
    selectedVehicle && estimate
      ? `Halo Bus Banter Garut, saya ingin tanya/booking:\nArmada: ${selectedVehicle.name}\nLayanan: ${serviceType}\nTanggal: ${pickupDate} s.d. ${returnDate}\nRute: ${pickupStop.label} → ${destinationStop.label}\nJarak PP+buffer: ${estimate.totalDistanceKm} km\nEstimasi ${estimate.fuelType}: ${estimate.fuelLiters} L (${formatIDR(estimate.fuelCost)})\nTotal Estimasi: ${formatIDR(estimate.totalPrice)}`
      : '';

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Peta Rute, Estimasi BBM &amp; Booking
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pilih lokasi berangkat (jemput) dari mana saja, tujuan, serta titik singgah wisata/ziarah untuk menghitung jarak &amp; biaya BBM otomatis.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-800 border border-amber-200">
          <Fuel className="h-3.5 w-3.5" />
          BBM Subsidi: {formatIDR(settings.fuelSubsidiPrice)}/L · Dexlite: {formatIDR(settings.dexlitePrice)}/L
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: Interactive Map & Multi-Stop Controls */}
        <div className="space-y-4 lg:col-span-7">
          <RouteMap
            pickup={pickupStop}
            waypoints={waypoints}
            destination={destinationStop}
            polyline={polyline}
            isFallback={isFallback}
            pinMode={pinMode}
            onMapClick={handleMapClick}
          />

          {/* Pin Mode Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Pin di peta:</span>
            {(
              [
                { id: 'pickup', label: 'Ubah Jemput (A)' },
                { id: 'waypoint', label: '+ Tambah Singgah' },
                { id: 'destination', label: 'Ubah Tujuan (B)' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setPinMode(pinMode === btn.id ? 'none' : btn.id)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  pinMode === btn.id
                    ? 'bg-red-500 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Search Address / Popular Pickups & Destinations */}
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 space-y-4">
            {/* Explicit Berangkat & Tujuan Pickers */}
            <div className="relative grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                  A · Berangkat Dari (Jemput)
                </div>
                <select
                  value={POPULAR_PICKUPS.some((p) => p.id === pickupStop.id) ? pickupStop.id : 'custom'}
                  onChange={(e) => {
                    const found = POPULAR_PICKUPS.find((p) => p.id === e.target.value);
                    if (found) setPickupStop(found);
                  }}
                  className="mt-0.5 w-full cursor-pointer bg-transparent text-xs font-bold text-slate-900 outline-none sm:text-sm"
                >
                  {!POPULAR_PICKUPS.some((p) => p.id === pickupStop.id) && (
                    <option value="custom">{pickupStop.label}</option>
                  )}
                  {POPULAR_PICKUPS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  const prevPickup = pickupStop;
                  setPickupStop(destinationStop);
                  setDestinationStop(prevPickup);
                }}
                title="Tukar titik berangkat & tujuan"
                className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-900 hover:text-white sm:absolute sm:top-1/2 sm:left-1/2 sm:z-10 sm:flex sm:-translate-x-1/2 sm:-translate-y-1/2"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
              </button>

              <div className="rounded-2xl border border-red-200 bg-red-50/40 px-3.5 py-2.5">
                <div className="text-[10px] font-bold tracking-wide text-red-400 uppercase">
                  B · Tujuan Akhir
                </div>
                <select
                  value={POPULAR_DESTINATIONS.some((d) => d.id === destinationStop.id) ? destinationStop.id : 'custom'}
                  onChange={(e) => {
                    const found = POPULAR_DESTINATIONS.find((d) => d.id === e.target.value);
                    if (found) setDestinationStop(found);
                  }}
                  className="mt-0.5 w-full cursor-pointer bg-transparent text-xs font-bold text-slate-900 outline-none sm:text-sm"
                >
                  {!POPULAR_DESTINATIONS.some((d) => d.id === destinationStop.id) && (
                    <option value="custom">{destinationStop.label}</option>
                  )}
                  {POPULAR_DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch())}
                  placeholder="Cari alamat/kota untuk Berangkat, Singgah, atau Tujuan..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-xs sm:text-sm outline-none focus:border-red-400 focus:bg-white"
                />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                className="cursor-pointer rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Cari'}
              </button>
            </div>

            {searchResults.length > 0 && (
              <div className="space-y-1.5 rounded-2xl border border-slate-100 bg-slate-50 p-2">
                {searchResults.map((res) => (
                  <div
                    key={res.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-800">{res.label}</span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPickupStop(res);
                          setSearchResults([]);
                        }}
                        className="cursor-pointer rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-700"
                      >
                        Set Berangkat
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWaypoints((p) => [...p, res]);
                          setSearchResults([]);
                        }}
                        className="cursor-pointer rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100"
                      >
                        + Singgah
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDestinationStop(res);
                          setSearchResults([]);
                        }}
                        className="cursor-pointer rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600 hover:bg-red-100"
                      >
                        Set Tujuan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div>
              <div className="mb-2 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                Tujuan Populer
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_DESTINATIONS.slice(0, 9).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDestinationStop(d)}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      destinationStop.id === d.id
                        ? 'bg-red-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {d.label.split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Route Stops List */}
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                  A
                </span>
                <span className="flex-1 truncate font-semibold text-slate-800">{pickupStop.label}</span>
                {pickupStop.id !== POOL_STOP.id && (
                  <button
                    type="button"
                    onClick={() => setPickupStop(POOL_STOP)}
                    className="cursor-pointer text-[11px] font-bold text-blue-600 hover:underline"
                  >
                    Reset Pool
                  </button>
                )}
              </div>

              {waypoints.map((wp, idx) => (
                <div key={wp.id} className="flex items-center gap-2 text-xs">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <span className="flex-1 truncate font-medium text-slate-700">{wp.label}</span>
                  <button
                    type="button"
                    onClick={() => setWaypoints((p) => p.filter((item) => item.id !== wp.id))}
                    className="cursor-pointer text-slate-400 hover:text-red-500"
                    aria-label="Hapus titik singgah"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              <div className="flex items-center gap-2 text-xs">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  B
                </span>
                <span className="flex-1 truncate font-semibold text-slate-900">{destinationStop.label}</span>
                <button
                  type="button"
                  onClick={() => setPinMode('waypoint')}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-200"
                >
                  <Plus className="h-3 w-3" /> Singgah
                </button>
              </div>
            </div>
          </div>

          {/* Transparent Fuel & Distance Formula Card */}
          {estimate && selectedVehicle && (
            <div className="rounded-3xl bg-[#0F172A] p-5 text-white shadow-lg sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  <Route className="h-4 w-4 text-red-400" />
                  Rumus Kalkulasi Otomatis
                </div>
                {routeLoading && <Loader2 className="h-4 w-4 animate-spin text-slate-300" />}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-[10px] text-slate-300">Jarak 1 Arah</div>
                  <div className="text-base font-extrabold">{estimate.oneWayKm} km</div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-[10px] text-slate-300">
                    Total (+{estimate.bufferPercent}% buffer)
                  </div>
                  <div className="text-base font-extrabold text-amber-300">
                    {estimate.totalDistanceKm} km
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-[10px] text-slate-300">Estimasi Waktu</div>
                  <div className="text-base font-extrabold">
                    {formatDuration(estimate.estimatedMinutes)}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-[10px] text-slate-300">Kebutuhan BBM</div>
                  <div className="text-base font-extrabold text-red-300">
                    {estimate.fuelLiters} Liter
                  </div>
                </div>
              </div>

              <div className="mt-3 text-[11px] leading-relaxed text-slate-300">
                <span className="font-semibold text-white">Rincian rumus:</span>{' '}
                {roundTrip ? `${estimate.oneWayKm} × 2 (PP)` : `${estimate.oneWayKm} (Sekali Jalan)`}{' '}
                + {estimate.bufferPercent}% buffer = <strong>{estimate.totalDistanceKm} km</strong> ÷{' '}
                {selectedVehicle.fuelRatioKmPerL} km/L = <strong>{estimate.fuelLiters} L</strong> ×{' '}
                {formatIDR(estimate.fuelPricePerLiter)} ={' '}
                <strong className="text-red-300">{formatIDR(estimate.fuelCost)}</strong>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Booking Form & Price Summary */}
        <form
          onSubmit={handleSubmitBooking}
          className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 sm:p-6"
        >
          <h2 className="text-lg font-extrabold text-slate-900">Detail Pemesanan</h2>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Pilih Armada</label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="w-full cursor-pointer rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-red-400"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — {v.capacity} kursi ({v.fuelRatioKmPerL} km/L) · {formatIDR(v.pricePerDay)}/hr
                  </option>
                ))}
              </select>
              {!available && (
                <div className="mt-1.5 flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Unit sedang dalam perawatan atau sudah dibooking pada tanggal tersebut.
                </div>
              )}
              {available && (
                <div className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Tersedia untuk tanggal pilihan Anda
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Jenis Layanan</label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value as ServiceType)}
                className="w-full cursor-pointer rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-red-400"
              >
                {SERVICE_TYPES.map((srv) => (
                  <option key={srv} value={srv}>
                    {srv}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Tgl Berangkat</label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold outline-none focus:border-red-400"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Tgl Pulang</label>
                <input
                  type="date"
                  value={returnDate}
                  min={pickupDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold outline-none focus:border-red-400"
                  required
                />
              </div>
            </div>

            {/* Fuel & Trip Toggles */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRoundTrip(!roundTrip)}
                className={`cursor-pointer rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                  roundTrip ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {roundTrip ? 'Pulang-Pergi (PP)' : 'Sekali Jalan'}
              </button>
              <button
                type="button"
                onClick={() => setIncludeToll(!includeToll)}
                className={`cursor-pointer rounded-2xl border px-3 py-2 text-xs font-bold transition ${
                  includeToll ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {includeToll ? '✓ Est. Tol & Parkir' : '+ Est. Tol & Parkir'}
              </button>
            </div>

            <div className="flex rounded-full bg-slate-100 p-1 text-xs font-bold">
              {(['BBM Subsidi', 'Dexlite'] as const).map((ft) => (
                <button
                  key={ft}
                  type="button"
                  onClick={() => setFuelTypeOverride(ft)}
                  className={`flex-1 cursor-pointer rounded-full py-1.5 transition ${
                    fuelTypeOverride === ft ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  {ft} ({formatIDR(ft === 'BBM Subsidi' ? settings.fuelSubsidiPrice : settings.dexlitePrice)})
                </button>
              ))}
            </div>
          </div>

          {/* Price Breakdown Box */}
          {estimate && selectedVehicle && (
            <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Sewa unit ({estimate.days} hari)</span>
                <span className="font-bold text-slate-900">{formatIDR(estimate.vehicleSubtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  {estimate.fuelType} ({estimate.fuelLiters} L)
                </span>
                <span className="font-bold text-slate-900">{formatIDR(estimate.fuelCost)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Uang jalan kru ({estimate.days} hari)</span>
                <span className="font-bold text-slate-900">{formatIDR(estimate.crewAllowance)}</span>
              </div>
              {estimate.tollParkingEstimate > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Estimasi tol &amp; parkir</span>
                  <span className="font-bold text-slate-900">{formatIDR(estimate.tollParkingEstimate)}</span>
                </div>
              )}
              {estimate.highSeasonMarkupAmount > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span>Markup High Season (+{estimate.highSeasonMarkupPercent}%)</span>
                  <span className="font-bold">{formatIDR(estimate.highSeasonMarkupAmount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-slate-200 pt-2.5">
                <span className="text-sm font-extrabold text-slate-900">Total Estimasi</span>
                <span className="text-lg font-extrabold text-red-600">
                  {formatIDR(estimate.totalPrice)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Minimum DP (30%)</span>
                <span className="font-bold text-slate-800">{formatIDR(estimate.dpAmount)}</span>
              </div>
            </div>
          )}

          {/* Customer Info */}
          <div className="space-y-2.5 border-t border-slate-100 pt-3">
            <div className="text-xs font-extrabold text-slate-900">Data Pemesan</div>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nama lengkap / instansi *"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-400 focus:bg-white"
              required
            />
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="No. WhatsApp *"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-400 focus:bg-white"
                required
              />
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Email (untuk E-Invoice)"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-400 focus:bg-white"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as Booking['paymentMethod'])}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 outline-none"
              >
                <option value="QRIS">QRIS</option>
                <option value="Virtual Account">Virtual Account</option>
                <option value="Transfer Bank">Transfer Bank</option>
                <option value="E-Wallet">E-Wallet</option>
              </select>

              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-600 hover:border-red-400">
                <Upload className="h-3.5 w-3.5" />
                <span>{proofPreview ? 'Bukti siap' : 'Upload DP (ops.)'}</span>
                <input type="file" accept="image/*" onChange={handleProofUpload} className="hidden" />
              </label>
            </div>

            <textarea
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              rows={2}
              placeholder="Catatan tambahan (jam jemput, permintaan karaoke, kursi lansia, dll.)"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-red-400 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={!available}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-red-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-500/25 transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Buat Booking &amp; Terbitkan E-Invoice</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <a
            href={buildWhatsAppLink(settings.whatsapp, waSummary)}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Tanya Estimasi Ini via WhatsApp</span>
          </a>
        </form>
      </div>

      <InvoiceModal booking={createdInvoice} onClose={() => setCreatedInvoice(null)} />
    </div>
  );
}
