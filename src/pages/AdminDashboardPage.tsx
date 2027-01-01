import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bus,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Fuel,
  Plus,
  RotateCcw,
  Settings2,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Booking, BookingStatus, ServiceType, Vehicle, VehicleCategory, VehicleStatus } from '../types';
import { exportToCSV, formatDateID, formatIDR, generateBookingCode } from '../lib/format';
import { POPULAR_DESTINATIONS, POPULAR_PICKUPS, SERVICE_TYPES } from '../data/seed';
import { calculateEstimate, haversineKm } from '../lib/calculator';

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'calendar'
  | 'fleet'
  | 'drivers'
  | 'settings'
  | 'finance';

function addDays(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function AdminDashboardPage() {
  const {
    vehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    drivers,
    addDriver,
    updateDriver,
    bookings,
    addBooking,
    updateBookingStatus,
    assignCrewToBooking,
    isVehicleAvailable,
    expenses,
    articles,
    addArticle,
    deleteArticle,
    settings,
    updateSettings,
    resetDemoData,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [calOffsetDays, setCalOffsetDays] = useState(0);

  // Admin Manual Booking Modal (triggered from Kalender OK cells or "+ Pesankan Manual")
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedCalBookingId, setSelectedCalBookingId] = useState<string | null>(null);
  const [mVehicleId, setMVehicleId] = useState(vehicles[0]?.id ?? '');
  const [mPickupDate, setMPickupDate] = useState(() => addDays(new Date(), 1));
  const [mReturnDate, setMReturnDate] = useState(() => addDays(new Date(), 1));
  const [mCustomerName, setMCustomerName] = useState('');
  const [mCustomerPhone, setMCustomerPhone] = useState('');
  const [mServiceType, setMServiceType] = useState<ServiceType>('Wisata');
  const [mPickupId, setMPickupId] = useState(POPULAR_PICKUPS[0].id);
  const [mDestId, setMDestId] = useState(POPULAR_DESTINATIONS[0].id);
  const [mDriverId, setMDriverId] = useState('');
  const [mStatus, setMStatus] = useState<BookingStatus>('DP Diterima');
  const [mRoundTrip, setMRoundTrip] = useState(true);
  const [mIncludeToll, setMIncludeToll] = useState(true);
  const [mNotes, setMNotes] = useState('');

  const openManualBooking = (vehicleId?: string, dateStr?: string) => {
    setMVehicleId(vehicleId ?? vehicles[0]?.id ?? '');
    const start = dateStr ?? addDays(new Date(), 1);
    setMPickupDate(start);
    setMReturnDate(start);
    setMCustomerName('');
    setMCustomerPhone('');
    setMDriverId('');
    setMStatus('DP Diterima');
    setMNotes('');
    setBookingModalOpen(true);
  };

  const modalVehicle = useMemo(
    () => vehicles.find((v) => v.id === mVehicleId) ?? vehicles[0],
    [vehicles, mVehicleId]
  );
  const modalPickupStop = POPULAR_PICKUPS.find((p) => p.id === mPickupId) ?? POPULAR_PICKUPS[0];
  const modalDestStop = POPULAR_DESTINATIONS.find((d) => d.id === mDestId) ?? POPULAR_DESTINATIONS[0];
  const modalAvailable = modalVehicle
    ? isVehicleAvailable(modalVehicle.id, mPickupDate, mReturnDate < mPickupDate ? mPickupDate : mReturnDate)
    : false;
  const modalEstimate = useMemo(() => {
    if (!modalVehicle) return null;
    const estOneWayKm = Math.round(haversineKm(modalPickupStop, modalDestStop) * 1.32 * 10) / 10;
    const estMinutes = Math.round((estOneWayKm / 48) * 60);
    return calculateEstimate({
      vehicle: modalVehicle,
      oneWayKm: estOneWayKm,
      oneWayMinutes: estMinutes,
      roundTrip: mRoundTrip,
      pickupDate: mPickupDate,
      returnDate: mReturnDate < mPickupDate ? mPickupDate : mReturnDate,
      includeTollEstimate: mIncludeToll,
      settings,
      isFallbackRoute: true,
    });
  }, [modalVehicle, modalPickupStop, modalDestStop, mRoundTrip, mPickupDate, mReturnDate, mIncludeToll, settings]);

  const handleSaveManualBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalVehicle || !modalEstimate) return;
    if (!modalAvailable) {
      showToast('Jadwal bentrok atau armada sedang servis! Pilih unit/tanggal lain.');
      return;
    }
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(),
      createdAt: new Date().toISOString().slice(0, 10),
      customerName: mCustomerName.trim(),
      customerPhone: mCustomerPhone.trim() || '-',
      customerEmail: 'admin-order@busbanter.id',
      vehicleId: modalVehicle.id,
      serviceType: mServiceType,
      pickupDate: mPickupDate,
      returnDate: mReturnDate < mPickupDate ? mPickupDate : mReturnDate,
      pickupStop: modalPickupStop,
      waypoints: [],
      destinationStop: modalDestStop,
      roundTrip: mRoundTrip,
      includeTollEstimate: mIncludeToll,
      extraNotes: mNotes.trim(),
      paymentMethod: 'Transfer Bank',
      status: mDriverId && mStatus === 'DP Diterima' ? 'Unit & Driver Ditugaskan' : mStatus,
      assignedDriverId: mDriverId || undefined,
      estimate: modalEstimate,
    };
    addBooking(newBooking);
    setBookingModalOpen(false);
  };

  const selectedCalBooking = bookings.find((b) => b.id === selectedCalBookingId) ?? null;

  // KPI Metrics
  const kpi = useMemo(() => {
    const valid = bookings.filter((b) => b.status !== 'Dibatalkan');
    const revenue = valid.reduce((s, b) => s + b.estimate.totalPrice, 0);
    const estFuel = valid.reduce((s, b) => s + b.estimate.fuelCost, 0);
    const realOps = expenses.reduce((s, e) => s + e.amount, 0);
    const realFuel = expenses
      .filter((e) => e.type === 'BBM Aktual')
      .reduce((s, e) => s + e.amount, 0);
    const activeUnits = vehicles.filter((v) => v.status === 'Berjalan').length;
    const standbyUnits = vehicles.filter((v) => v.status === 'Tersedia').length;
    return {
      totalBookings: valid.length,
      revenue,
      estFuel,
      realFuel,
      realOps,
      netProfit: revenue - realOps,
      activeUnits,
      standbyUnits,
    };
  }, [bookings, expenses, vehicles]);

  // Add Fleet Form
  const [vehName, setVehName] = useState('');
  const [vehCat, setVehCat] = useState<VehicleCategory>('Medium Bus');
  const [vehBrand, setVehBrand] = useState('');
  const [vehPlate, setVehPlate] = useState('');
  const [vehCap, setVehCap] = useState('31');
  const [vehRatio, setVehRatio] = useState('5');
  const [vehPrice, setVehPrice] = useState('1600000');

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    const imgMap: Record<VehicleCategory, string> = {
      'Big Bus': '/images/big-bus-hdd-jb3.jpg',
      'Medium Bus': '/images/medium-bus.jpg',
      Minibus: '/images/coaster.jpg',
      Van: '/images/toyota-hi-ace.jpg',
    };
    const newV: Vehicle = {
      id: `veh-${Date.now()}`,
      slug: vehName.toLowerCase().replace(/\s+/g, '-'),
      name: vehName,
      category: vehCat,
      brand: vehBrand || vehCat,
      plateNumber: vehPlate || 'Z 7799 DA',
      capacity: Number(vehCap) || 30,
      seatSets: Number(vehCap) || 30,
      fuelRatioKmPerL: Number(vehRatio) || 5,
      pricePerDay: Number(vehPrice) || 1500000,
      crewAllowancePerDay: vehCat === 'Big Bus' ? 350000 : 200000,
      facilities: ['AC Dingin', 'TV LED', 'Karaoke', 'Charger HP'],
      description: 'Armada baru PT. Banter Sarana Prima siap melayani perjalanan wisata.',
      image: imgMap[vehCat],
      status: 'Tersedia',
      rating: 5.0,
      reviewCount: 1,
      year: 2025,
    };
    addVehicle(newV);
    setVehName('');
    setVehBrand('');
    setVehPlate('');
  };

  // Add Driver Form
  const [drvName, setDrvName] = useState('');
  const [drvPhone, setDrvPhone] = useState('');
  const [drvSim, setDrvSim] = useState('SIM B2 Umum');
  const [drvExp, setDrvExp] = useState('2028-12-31');

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    addDriver({
      id: `drv-${Date.now()}`,
      name: drvName,
      phone: drvPhone,
      role: 'Driver Utama',
      simType: drvSim,
      simExpiry: drvExp,
      status: 'Tersedia',
      experienceYears: 5,
      avatarInitials: drvName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      rating: 4.9,
    });
    setDrvName('');
    setDrvPhone('');
  };

  // CMS Article Form
  const [artTitle, setArtTitle] = useState('');
  const [artExcerpt, setArtExcerpt] = useState('');
  const [artCat, setArtCat] = useState<'Wisata' | 'Pengumuman' | 'Tips'>('Wisata');

  const handleAddArticle = (e: React.FormEvent) => {
    e.preventDefault();
    addArticle({
      id: `art-${Date.now()}`,
      slug: artTitle.toLowerCase().replace(/\s+/g, '-'),
      title: artTitle,
      category: artCat,
      excerpt: artExcerpt,
      content: artExcerpt,
      image: '/images/situ-cangkuang.jpg',
      publishedAt: new Date().toISOString().slice(0, 10),
      readTime: '2 mnt baca',
      destinationPreset: POPULAR_DESTINATIONS[0],
    });
    setArtTitle('');
    setArtExcerpt('');
  };

  // Calendar dates (12 days window starting -1 day + offset)
  const calendarDays = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 12 }, (_, i) => addDays(base, i - 1 + calOffsetDays));
  }, [calOffsetDays]);

  const exportFinanceCSV = () => {
    const header = ['Kode Booking', 'Pemesan', 'Layanan', 'Jarak (km)', 'Est. BBM (Rp)', 'Realisasi BBM (Rp)', 'Total Harga (Rp)', 'Status'];
    const rows = bookings.map((b) => {
      const actualFuel = expenses
        .filter((e) => e.bookingId === b.id && e.type === 'BBM Aktual')
        .reduce((s, e) => s + e.amount, 0);
      return [
        b.code,
        b.customerName,
        b.serviceType,
        b.estimate.totalDistanceKm,
        b.estimate.fuelCost,
        actualFuel,
        b.estimate.totalPrice,
        b.status,
      ];
    });
    exportToCSV('laporan-keuangan-bus-banter.csv', [header, ...rows]);
  };

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Analitik', icon: BarChart3 },
    { id: 'bookings', label: 'Booking & Kru', icon: FileText },
    { id: 'calendar', label: 'Kalender', icon: CalendarDays },
    { id: 'fleet', label: 'Armada', icon: Bus },
    { id: 'drivers', label: 'Driver', icon: Users },
    { id: 'settings', label: 'Tarif & BBM', icon: Settings2 },
    { id: 'finance', label: 'Laporan & CMS', icon: Wallet },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold tracking-wide text-red-500 uppercase">
            Management Panel · {settings.companyName}
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard Admin &amp; Owner
          </h1>
        </div>
        <button
          onClick={resetDemoData}
          className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Data Demo
        </button>
      </div>

      {/* Tab Bar */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold text-slate-500">Total Booking Aktif</div>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">{kpi.totalBookings}</div>
              <div className="mt-1 text-xs text-emerald-600 font-semibold">
                {kpi.activeUnits} unit jalan · {kpi.standbyUnits} standby
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold text-slate-500">Pendapatan Kotor (Est.)</div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">{formatIDR(kpi.revenue)}</div>
              <div className="mt-1 text-xs text-slate-400">Akumulasi booking non-batal</div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold text-slate-500">Biaya Operasional / BBM</div>
              <div className="mt-2 text-2xl font-extrabold text-red-600">{formatIDR(kpi.realOps)}</div>
              <div className="mt-1 text-xs text-slate-400">Est. BBM: {formatIDR(kpi.estFuel)}</div>
            </div>
            <div className="rounded-3xl bg-[#0F172A] p-5 text-white shadow-lg">
              <div className="text-xs font-semibold text-slate-300">Estimasi Laba Bersih</div>
              <div className="mt-2 text-2xl font-extrabold text-emerald-400">
                {formatIDR(kpi.netProfit)}
              </div>
              <div className="mt-1 text-xs text-slate-400">Pendapatan − realisasi lapangan</div>
            </div>
          </div>

          {/* Estimasi vs Realisasi Bar Chart */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-slate-900">
              Perbandingan Estimasi vs Realisasi BBM per Trip
            </h2>
            <p className="text-xs text-slate-500">
              Data realisasi otomatis ditarik dari struk BBM aktual yang diinput Driver.
            </p>
            <div className="mt-6 space-y-4">
              {bookings.slice(0, 5).map((b) => {
                const realFuel = expenses
                  .filter((e) => e.bookingId === b.id && e.type === 'BBM Aktual')
                  .reduce((s, e) => s + e.amount, 0);
                const maxVal = Math.max(b.estimate.fuelCost, realFuel, 100000);
                return (
                  <div key={b.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-800">
                        {b.code} — {b.destinationStop.label.split(' (')[0]}
                      </span>
                      <span className="text-slate-500">
                        Est: <strong>{formatIDR(b.estimate.fuelCost)}</strong> · Real:{' '}
                        <strong className="text-red-600">{formatIDR(realFuel)}</strong>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-slate-900"
                          style={{ width: `${(b.estimate.fuelCost / maxVal) * 100}%` }}
                        />
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-red-500"
                          style={{ width: `${(realFuel / maxVal) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex gap-4 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-900" /> Estimasi Sistem
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Realisasi Struk Driver
              </span>
            </div>
          </div>
        </div>
      )}

      {/* BOOKINGS & PENUGASAN */}
      {tab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Daftar Booking &amp; Penugasan Kru</h2>
              <p className="text-xs text-slate-500">Verifikasi pesanan masuk atau tambahkan pesanan langsung via telepon/WA.</p>
            </div>
            <button
              onClick={() => openManualBooking()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-red-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-600"
            >
              <Plus className="h-3.5 w-3.5" /> Pesankan Manual
            </button>
          </div>
          {bookings.map((bk) => (
            <div key={bk.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="grid gap-4 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-slate-900">{bk.code}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                      {bk.serviceType}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900">{bk.customerName}</div>
                  <div className="text-xs text-slate-500">
                    {formatDateID(bk.pickupDate)} – {formatDateID(bk.returnDate)} ·{' '}
                    {bk.destinationStop.label}
                  </div>
                  <div className="mt-1 text-xs font-bold text-red-600">
                    {formatIDR(bk.estimate.totalPrice)} (BBM: {formatIDR(bk.estimate.fuelCost)})
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-3 lg:col-span-7">
                  <div>
                    <label className="mb-1 block text-[10px] font-bold text-slate-400 uppercase">
                      Status
                    </label>
                    <select
                      value={bk.status}
                      onChange={(e) => updateBookingStatus(bk.id, e.target.value as BookingStatus)}
                      className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold outline-none"
                    >
                      {[
                        'Menunggu Verifikasi',
                        'DP Diterima',
                        'Unit & Driver Ditugaskan',
                        'Berjalan',
                        'Selesai',
                        'Dibatalkan',
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] font-bold text-slate-400 uppercase">
                      Armada
                    </label>
                    <select
                      value={bk.vehicleId}
                      onChange={(e) =>
                        assignCrewToBooking(bk.id, e.target.value, bk.assignedDriverId, bk.assignedConductorId)
                      }
                      className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold outline-none"
                    >
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.plateNumber})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] font-bold text-slate-400 uppercase">
                      Driver
                    </label>
                    <select
                      value={bk.assignedDriverId ?? ''}
                      onChange={(e) =>
                        assignCrewToBooking(bk.id, bk.vehicleId, e.target.value || undefined, bk.assignedConductorId)
                      }
                      className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold outline-none"
                    >
                      <option value="">— Pilih Driver —</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CALENDAR ANTI-BENTROK */}
      {tab === 'calendar' && (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Kalender Ketersediaan Armada (Anti-Bentrok)
              </h2>
              <p className="text-xs text-slate-500">
                Klik kotak <strong>OK</strong> untuk langsung memesan/menambahkan jadwal pada tanggal tersebut, atau klik <strong>BOK</strong> untuk mengelola pesanan.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-full border border-slate-200 bg-slate-50 p-1 text-xs font-bold">
                <button
                  onClick={() => setCalOffsetDays((d) => d - 7)}
                  className="cursor-pointer rounded-full p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
                  title="7 hari sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCalOffsetDays(0)}
                  className="cursor-pointer rounded-full px-3 py-1 text-[11px] text-slate-700 hover:bg-white"
                >
                  Hari Ini
                </button>
                <button
                  onClick={() => setCalOffsetDays((d) => d + 7)}
                  className="cursor-pointer rounded-full p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
                  title="7 hari berikutnya"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => openManualBooking()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-red-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-600"
              >
                <Plus className="h-3.5 w-3.5" /> Pesankan Armada
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-xs">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-white py-2 pr-4 text-left font-bold text-slate-500">
                    Armada
                  </th>
                  {calendarDays.map((day) => (
                    <th key={day} className="px-1 py-2 text-center font-bold text-slate-500">
                      {day.slice(8)}/{day.slice(5, 7)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vehicles.map((veh) => (
                  <tr key={veh.id}>
                    <td className="sticky left-0 bg-white py-3 pr-4">
                      <div className="font-bold text-slate-900">{veh.name}</div>
                      <div className="text-[10px] text-slate-400">{veh.plateNumber}</div>
                    </td>
                    {calendarDays.map((day) => {
                      const hit = bookings.find(
                        (b) =>
                          b.vehicleId === veh.id &&
                          b.status !== 'Dibatalkan' &&
                          day >= b.pickupDate &&
                          day <= b.returnDate
                      );
                      const isMaint = veh.status === 'Servis';
                      return (
                        <td key={day} className="p-1 text-center">
                          <button
                            type="button"
                            disabled={isMaint}
                            onClick={() => {
                              if (hit) setSelectedCalBookingId(hit.id);
                              else openManualBooking(veh.id, day);
                            }}
                            title={
                              hit
                                ? `${hit.code}: ${hit.customerName} (${hit.status}) — klik untuk kelola`
                                : isMaint
                                ? 'Perawatan / Servis'
                                : `Tersedia — klik untuk pesankan ${veh.name} pada ${formatDateID(day)}`
                            }
                            className={`h-9 w-full rounded-lg text-[10px] font-bold transition ${
                              isMaint
                                ? 'cursor-not-allowed bg-amber-200 text-amber-900'
                                : hit
                                ? 'cursor-pointer bg-red-500 text-white hover:bg-red-600'
                                : 'cursor-pointer bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white'
                            }`}
                          >
                            {isMaint ? 'SRV' : hit ? 'BOK' : 'OK'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-emerald-100" /> OK = Tersedia (klik untuk pesan)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-red-500" /> BOK = Terbooking (klik untuk detail)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-amber-200" /> SRV = Perawatan / Servis
            </span>
          </div>
        </div>
      )}

      {/* FLEET CRUD */}
      {tab === 'fleet' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddVehicle}
            className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4 h-fit"
          >
            <h2 className="text-sm font-extrabold text-slate-900">Tambah Unit Armada Baru</h2>
            <input
              value={vehName}
              onChange={(e) => setVehName(e.target.value)}
              placeholder="Nama unit (mis. Big Bus SHD JB5)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-red-400"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={vehCat}
                onChange={(e) => setVehCat(e.target.value as VehicleCategory)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold"
              >
                <option value="Big Bus">Big Bus</option>
                <option value="Medium Bus">Medium Bus</option>
                <option value="Minibus">Minibus</option>
                <option value="Van">Van</option>
              </select>
              <input
                value={vehPlate}
                onChange={(e) => setVehPlate(e.target.value)}
                placeholder="Plat (Z 7788 DA)"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
            </div>
            <input
              value={vehBrand}
              onChange={(e) => setVehBrand(e.target.value)}
              placeholder="Merek / Sasis (mis. Mercedes Benz)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={vehCap}
                onChange={(e) => setVehCap(e.target.value)}
                placeholder="Kursi"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <input
                type="number"
                step="0.1"
                value={vehRatio}
                onChange={(e) => setVehRatio(e.target.value)}
                placeholder="km/L"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={vehPrice}
                onChange={(e) => setVehPrice(e.target.value)}
                placeholder="Tarif/hr"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-red-500 py-2.5 text-xs font-bold text-white hover:bg-red-600"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Armada
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {vehicles.map((v) => (
              <div
                key={v.id}
                className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <img
                  src={v.image}
                  alt={v.name}
                  className="studio-card-img h-20 w-28 shrink-0 rounded-2xl object-contain p-1"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-slate-900">
                    {v.name} <span className="text-xs font-medium text-slate-400">({v.plateNumber})</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {v.capacity} kursi · Rasio {v.fuelRatioKmPerL} km/L · {formatIDR(v.pricePerDay)}/hari
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={v.status}
                    onChange={(e) => updateVehicle({ ...v, status: e.target.value as VehicleStatus })}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold"
                  >
                    <option value="Tersedia">Tersedia</option>
                    <option value="Berjalan">Berjalan</option>
                    <option value="Servis">Servis</option>
                  </select>
                  <button
                    onClick={() => deleteVehicle(v.id)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                    title="Hapus unit"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DRIVERS */}
      {tab === 'drivers' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddDriver}
            className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4 h-fit"
          >
            <h2 className="text-sm font-extrabold text-slate-900">Tambah Driver / Kru</h2>
            <input
              value={drvName}
              onChange={(e) => setDrvName(e.target.value)}
              placeholder="Nama lengkap driver"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              required
            />
            <input
              value={drvPhone}
              onChange={(e) => setDrvPhone(e.target.value)}
              placeholder="No. HP / WhatsApp"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              required
            />
            <input
              value={drvSim}
              onChange={(e) => setDrvSim(e.target.value)}
              placeholder="Jenis SIM (SIM B2 Umum)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
            <label className="block text-[10px] font-bold text-slate-400 uppercase">
              Masa Berlaku SIM
              <input
                type="date"
                value={drvExp}
                onChange={(e) => setDrvExp(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
              />
            </label>
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-full bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-red-500"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Kru
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {drivers.map((d) => (
              <div key={d.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-xs font-extrabold text-white">
                      {d.avatarInitials}
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">{d.name}</div>
                      <div className="text-[11px] text-slate-500">{d.role} · {d.phone}</div>
                    </div>
                  </div>
                  <select
                    value={d.status}
                    onChange={(e) => updateDriver({ ...d, status: e.target.value as typeof d.status })}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold"
                  >
                    <option value="Tersedia">Tersedia</option>
                    <option value="Bertugas">Bertugas</option>
                    <option value="Libur">Libur</option>
                  </select>
                </div>
                <div className="mt-3 flex justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                  <span>{d.simType}</span>
                  <span>Berlaku s.d. {formatDateID(d.simExpiry)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS & DYNAMIC FUEL PRICING */}
      {tab === 'settings' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Fuel className="h-5 w-5 text-red-500" /> Pengaturan Harga BBM &amp; Kalkulator
            </h2>
            <p className="text-xs text-slate-500">
              Perubahan di sini langsung memperbarui kalkulasi harga di seluruh halaman Pelanggan secara real-time.
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-slate-600">BBM Subsidi (Rp/L)</span>
                <input
                  type="number"
                  value={settings.fuelSubsidiPrice}
                  onChange={(e) => updateSettings({ fuelSubsidiPrice: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-600">Dexlite / Non-Sub (Rp/L)</span>
                <input
                  type="number"
                  value={settings.dexlitePrice}
                  onChange={(e) => updateSettings({ dexlitePrice: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-600">Buffer Rute Lokal (%)</span>
                <input
                  type="number"
                  value={settings.routeBufferPercent}
                  onChange={(e) => updateSettings({ routeBufferPercent: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-600">Est. Tol/Parkir (Rp/km)</span>
                <input
                  type="number"
                  value={settings.tollPerKmEstimate}
                  onChange={(e) => updateSettings({ tollPerKmEstimate: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold"
                />
              </label>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs">
              <div>
                <div className="font-bold text-amber-900">Mode High Season (Lebaran / Libur)</div>
                <div className="text-[11px] text-amber-700">
                  Terapkan markup +{settings.highSeasonMarkupPercent}% otomatis
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.highSeasonActive}
                onChange={(e) => updateSettings({ highSeasonActive: e.target.checked })}
                className="h-5 w-5 cursor-pointer accent-red-500"
              />
            </div>

            <div className="flex gap-2">
              {(['BBM Subsidi', 'Dexlite'] as const).map((ft) => (
                <button
                  key={ft}
                  onClick={() => updateSettings({ activeFuelType: ft })}
                  className={`flex-1 cursor-pointer rounded-full py-2.5 text-xs font-bold transition ${
                    settings.activeFuelType === ft
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  Default: {ft}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-slate-900">Profil &amp; Kontak Perusahaan</h2>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-bold text-slate-600">WhatsApp Resmi (kode negara)</span>
                <input
                  value={settings.whatsapp}
                  onChange={(e) => updateSettings({ whatsapp: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-bold text-slate-600">Email</span>
                <input
                  value={settings.email}
                  onChange={(e) => updateSettings({ email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-bold text-slate-600">Rekening Pembayaran Invoice</span>
                <input
                  value={settings.bankAccountInfo}
                  onChange={(e) => updateSettings({ bankAccountInfo: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* FINANCE & CMS */}
      {tab === 'finance' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Rekap Keuangan &amp; BBM</h2>
                <p className="text-xs text-slate-500">Perbandingan estimasi BBM sistem vs realisasi lapangan.</p>
              </div>
              <button
                onClick={exportFinanceCSV}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
              >
                <Download className="h-3.5 w-3.5" /> Export Excel / CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Kode</th>
                    <th className="py-2 pr-3">Pemesan</th>
                    <th className="py-2 pr-3">Jarak</th>
                    <th className="py-2 pr-3 text-right">Est. BBM</th>
                    <th className="py-2 pr-3 text-right">Real. BBM</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => {
                    const realFuel = expenses
                      .filter((e) => e.bookingId === b.id && e.type === 'BBM Aktual')
                      .reduce((s, e) => s + e.amount, 0);
                    return (
                      <tr key={b.id}>
                        <td className="py-3 pr-3 font-mono font-bold text-slate-900">{b.code}</td>
                        <td className="py-3 pr-3 font-semibold text-slate-700">{b.customerName}</td>
                        <td className="py-3 pr-3 text-slate-500">{b.estimate.totalDistanceKm} km</td>
                        <td className="py-3 pr-3 text-right font-semibold">{formatIDR(b.estimate.fuelCost)}</td>
                        <td className="py-3 pr-3 text-right font-bold text-red-600">{formatIDR(realFuel)}</td>
                        <td className="py-3 text-right font-extrabold text-slate-900">
                          {formatIDR(b.estimate.totalPrice)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* CMS */}
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleAddArticle}
              className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5"
            >
              <h2 className="text-sm font-extrabold text-slate-900">CMS: Publikasikan Artikel / Pengumuman</h2>
              <input
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Judul artikel atau pengumuman"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                required
              />
              <select
                value={artCat}
                onChange={(e) => setArtCat(e.target.value as typeof artCat)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold"
              >
                <option value="Wisata">Wisata</option>
                <option value="Pengumuman">Pengumuman</option>
                <option value="Tips">Tips Perjalanan</option>
              </select>
              <textarea
                rows={3}
                value={artExcerpt}
                onChange={(e) => setArtExcerpt(e.target.value)}
                placeholder="Ringkasan & isi konten..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                required
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-red-500 py-2.5 text-xs font-bold text-white hover:bg-red-600"
              >
                Publikasikan
              </button>
            </form>

            <div className="space-y-2.5 lg:col-span-7">
              {articles.map((art) => (
                <div
                  key={art.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs"
                >
                  <div>
                    <div className="text-[10px] font-bold text-red-500">{art.category}</div>
                    <div className="text-sm font-bold text-slate-900">{art.title}</div>
                  </div>
                  <button
                    onClick={() => deleteArticle(art.id)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* ADMIN MANUAL BOOKING MODAL */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-sm sm:p-4">
          <form
            onSubmit={handleSaveManualBooking}
            className="animate-fade-up relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold text-red-500 uppercase">Input Order Admin</span>
                <h3 className="text-lg font-extrabold text-slate-900">Tambah / Pesankan Armada</h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-600">Pilih Armada</label>
                <select
                  value={mVehicleId}
                  onChange={(e) => setMVehicleId(e.target.value)}
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-bold outline-none"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.plateNumber}) — {v.capacity} kursi
                    </option>
                  ))}
                </select>
                {!modalAvailable && (
                  <div className="mt-1.5 flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 font-semibold text-amber-800">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Bentrok jadwal atau unit sedang perawatan!
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="mb-1 block font-bold text-slate-600">Tgl Berangkat</span>
                  <input
                    type="date"
                    value={mPickupDate}
                    onChange={(e) => setMPickupDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block font-bold text-slate-600">Tgl Pulang</span>
                  <input
                    type="date"
                    value={mReturnDate}
                    min={mPickupDate}
                    onChange={(e) => setMReturnDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold"
                    required
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block font-bold text-slate-600">Berangkat Dari</span>
                  <select
                    value={mPickupId}
                    onChange={(e) => setMPickupId(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold"
                  >
                    {POPULAR_PICKUPS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block font-bold text-slate-600">Tujuan</span>
                  <select
                    value={mDestId}
                    onChange={(e) => setMDestId(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold"
                  >
                    {POPULAR_DESTINATIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  value={mCustomerName}
                  onChange={(e) => setMCustomerName(e.target.value)}
                  placeholder="Nama pemesan / instansi *"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-medium outline-none focus:border-red-400"
                  required
                />
                <input
                  value={mCustomerPhone}
                  onChange={(e) => setMCustomerPhone(e.target.value)}
                  placeholder="No. HP / WhatsApp *"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-medium outline-none focus:border-red-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={mServiceType}
                  onChange={(e) => setMServiceType(e.target.value as ServiceType)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold"
                >
                  {SERVICE_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={mDriverId}
                  onChange={(e) => setMDriverId(e.target.value)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold"
                >
                  <option value="">— Tugaskan Driver (ops.) —</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={mStatus}
                  onChange={(e) => setMStatus(e.target.value as BookingStatus)}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-bold"
                >
                  <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                  <option value="DP Diterima">DP Diterima</option>
                  <option value="Unit & Driver Ditugaskan">Unit &amp; Driver Ditugaskan</option>
                  <option value="Berjalan">Berjalan</option>
                </select>
                <button
                  type="button"
                  onClick={() => setMRoundTrip(!mRoundTrip)}
                  className={`cursor-pointer rounded-xl border px-3 py-2 font-bold ${
                    mRoundTrip ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {mRoundTrip ? 'PP' : '1 Arah'}
                </button>
                <button
                  type="button"
                  onClick={() => setMIncludeToll(!mIncludeToll)}
                  className={`cursor-pointer rounded-xl border px-3 py-2 font-bold ${
                    mIncludeToll ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Tol
                </button>
              </div>

              <textarea
                rows={2}
                value={mNotes}
                onChange={(e) => setMNotes(e.target.value)}
                placeholder="Catatan order (jam jemput, DP tunai/transfer, dll.)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-red-400"
              />

              {modalEstimate && (
                <div className="flex items-center justify-between rounded-2xl bg-slate-900 px-4 py-3 text-white">
                  <div>
                    <div className="text-[10px] text-slate-300">
                      {modalEstimate.totalDistanceKm} km · {modalEstimate.fuelLiters} L BBM ({formatIDR(modalEstimate.fuelCost)})
                    </div>
                    <div className="text-xs font-semibold text-slate-200">
                      {modalEstimate.days} hari · DP 30%: {formatIDR(modalEstimate.dpAmount)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-300">Total Est.</div>
                    <div className="text-base font-extrabold text-red-400">
                      {formatIDR(modalEstimate.totalPrice)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!modalAvailable}
              className="w-full cursor-pointer rounded-full bg-red-500 py-3 text-sm font-bold text-white shadow-md hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Simpan &amp; Kunci Jadwal Kalender
            </button>
          </form>
        </div>
      )}

      {/* CALENDAR BOOKING QUICK DETAIL MODAL */}
      {selectedCalBooking && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
          <div className="animate-fade-up w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-extrabold text-red-500">
                  {selectedCalBooking.code}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {selectedCalBooking.customerName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCalBooking.serviceType} · {selectedCalBooking.customerPhone}
                </p>
              </div>
              <button
                onClick={() => setSelectedCalBookingId(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5 rounded-2xl bg-slate-50 p-3.5 text-xs">
              <div>
                Jadwal: <strong>{formatDateID(selectedCalBooking.pickupDate)} – {formatDateID(selectedCalBooking.returnDate)}</strong>
              </div>
              <div>Berangkat: <strong>{selectedCalBooking.pickupStop.label}</strong></div>
              <div>Tujuan: <strong>{selectedCalBooking.destinationStop.label}</strong></div>
              <div>
                Estimasi Total: <strong className="text-red-600">{formatIDR(selectedCalBooking.estimate.totalPrice)}</strong>{' '}
                (BBM {selectedCalBooking.estimate.fuelLiters} L)
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="block">
                <span className="mb-1 block font-bold text-slate-500">Status</span>
                <select
                  value={selectedCalBooking.status}
                  onChange={(e) =>
                    updateBookingStatus(selectedCalBooking.id, e.target.value as BookingStatus)
                  }
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-bold"
                >
                  {[
                    'Menunggu Verifikasi',
                    'DP Diterima',
                    'Unit & Driver Ditugaskan',
                    'Berjalan',
                    'Selesai',
                    'Dibatalkan',
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block font-bold text-slate-500">Driver</span>
                <select
                  value={selectedCalBooking.assignedDriverId ?? ''}
                  onChange={(e) =>
                    assignCrewToBooking(
                      selectedCalBooking.id,
                      selectedCalBooking.vehicleId,
                      e.target.value || undefined,
                      selectedCalBooking.assignedConductorId
                    )
                  }
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-bold"
                >
                  <option value="">— Pilih —</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  updateBookingStatus(selectedCalBooking.id, 'Dibatalkan');
                  setSelectedCalBookingId(null);
                }}
                className="flex-1 cursor-pointer rounded-full border border-red-200 bg-red-50 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                Batalkan &amp; Bebaskan Slot
              </button>
              <button
                onClick={() => setSelectedCalBookingId(null)}
                className="flex-1 cursor-pointer rounded-full bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
