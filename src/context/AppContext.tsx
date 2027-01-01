import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppPage,
  AppSettings,
  Article,
  Booking,
  BookingStatus,
  CurrentUser,
  Driver,
  RouteStop,
  ServiceType,
  TripChecklist,
  TripExpense,
  UserRole,
  Vehicle,
} from '../types';
import {
  DEFAULT_SETTINGS,
  POOL_STOP,
  SEED_ARTICLES,
  SEED_BOOKINGS,
  SEED_DRIVERS,
  SEED_EXPENSES,
  SEED_VEHICLES,
} from '../data/seed';
import { datesOverlap } from '../lib/format';

export interface CalculatorPrefill {
  pickupStop?: RouteStop;
  destinationStop?: RouteStop;
  pickupDate?: string;
  returnDate?: string;
  vehicleId?: string;
  serviceType?: ServiceType;
}

interface AppContextValue {
  page: AppPage;
  setPage: (p: AppPage) => void;
  selectedVehicleId: string | null;
  setSelectedVehicleId: (id: string | null) => void;
  calcPrefill: CalculatorPrefill | null;
  setCalcPrefill: (p: CalculatorPrefill | null) => void;
  openCalculatorWith: (p: CalculatorPrefill) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  currentUser: CurrentUser;
  loginAs: (user: CurrentUser) => void;
  switchRoleQuick: (role: UserRole) => void;
  toast: string | null;
  showToast: (msg: string) => void;

  vehicles: Vehicle[];
  addVehicle: (v: Vehicle) => void;
  updateVehicle: (v: Vehicle) => void;
  deleteVehicle: (id: string) => void;

  drivers: Driver[];
  addDriver: (d: Driver) => void;
  updateDriver: (d: Driver) => void;

  bookings: Booking[];
  addBooking: (b: Booking) => void;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  assignCrewToBooking: (id: string, vehicleId: string, driverId?: string, conductorId?: string) => void;
  updateBookingChecklist: (id: string, checklist: TripChecklist) => void;
  isVehicleAvailable: (vehicleId: string, start: string, end: string, excludeBookingId?: string) => boolean;

  expenses: TripExpense[];
  addExpense: (e: TripExpense) => void;

  articles: Article[];
  addArticle: (a: Article) => void;
  updateArticle: (a: Article) => void;
  deleteArticle: (id: string) => void;

  settings: AppSettings;
  updateSettings: (s: Partial<AppSettings>) => void;

  resetDemoData: () => void;
}

const STORAGE_KEY = 'banter_webapp_state_v2';

const DEFAULT_USER: CurrentUser = {
  name: 'Tamu Pelanggan',
  email: 'pelanggan@contoh.id',
  phone: '0812-3456-7890',
  role: 'customer',
};

const AppContext = createContext<AppContextValue | null>(null);

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] !== undefined ? parsed[key] : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [page, setPageState] = useState<AppPage>('home');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [calcPrefill, setCalcPrefill] = useState<CalculatorPrefill | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => loadState('vehicles', SEED_VEHICLES));
  const [drivers, setDrivers] = useState<Driver[]>(() => loadState('drivers', SEED_DRIVERS));
  const [bookings, setBookings] = useState<Booking[]>(() => loadState('bookings', SEED_BOOKINGS));
  const [expenses, setExpenses] = useState<TripExpense[]>(() => loadState('expenses', SEED_EXPENSES));
  const [articles, setArticles] = useState<Article[]>(() => loadState('articles', SEED_ARTICLES));
  const [settings, setSettings] = useState<AppSettings>(() => loadState('settings', DEFAULT_SETTINGS));
  const [currentUser, setCurrentUser] = useState<CurrentUser>(() => loadState('currentUser', DEFAULT_USER));

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ vehicles, drivers, bookings, expenses, articles, settings, currentUser })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [vehicles, drivers, bookings, expenses, articles, settings, currentUser]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3200);
  };

  const setPage = (p: AppPage) => {
    setPageState(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCalculatorWith = (prefill: CalculatorPrefill) => {
    setCalcPrefill({ pickupStop: POOL_STOP, ...prefill });
    setPage('calculator');
  };

  const loginAs = (user: CurrentUser) => {
    setCurrentUser(user);
    setAuthModalOpen(false);
    if (user.role === 'driver') setPage('driver');
    else if (user.role === 'admin') setPage('admin');
    else setPage('home');
    showToast(`Masuk sebagai ${user.name} (${user.role === 'admin' ? 'Admin / Owner' : user.role === 'driver' ? 'Driver' : 'Pelanggan'})`);
  };

  const switchRoleQuick = (role: UserRole) => {
    if (role === 'driver') {
      loginAs({
        name: drivers[0]?.name || 'H. Deden Suryana',
        email: 'driver@busbanter.id',
        phone: drivers[0]?.phone || '0812-2345-6701',
        role: 'driver',
        driverId: drivers[0]?.id,
      });
    } else if (role === 'admin') {
      loginAs({
        name: 'Hj. Teti Yuliani, S.Sos',
        email: settings.email,
        phone: settings.phoneDisplay,
        role: 'admin',
      });
    } else {
      loginAs(DEFAULT_USER);
    }
  };

  const addVehicle = (v: Vehicle) => {
    setVehicles((prev) => [v, ...prev]);
    showToast(`Armada ${v.name} berhasil ditambahkan`);
  };

  const updateVehicle = (v: Vehicle) => {
    setVehicles((prev) => prev.map((item) => (item.id === v.id ? v : item)));
    showToast(`Data armada ${v.name} diperbarui`);
  };

  const deleteVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((item) => item.id !== id));
    showToast('Armada dihapus');
  };

  const addDriver = (d: Driver) => {
    setDrivers((prev) => [d, ...prev]);
    showToast(`Kru ${d.name} ditambahkan`);
  };

  const updateDriver = (d: Driver) => {
    setDrivers((prev) => prev.map((item) => (item.id === d.id ? d : item)));
    showToast(`Data kru ${d.name} diperbarui`);
  };

  const addBooking = (b: Booking) => {
    setBookings((prev) => [b, ...prev]);
    showToast(`Booking ${b.code} berhasil dibuat!`);
  };

  const updateBookingStatus = (id: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    showToast(`Status booking diperbarui: ${status}`);
  };

  const assignCrewToBooking = (
    id: string,
    vehicleId: string,
    driverId?: string,
    conductorId?: string
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              vehicleId,
              assignedDriverId: driverId,
              assignedConductorId: conductorId,
              status:
                b.status === 'Menunggu Verifikasi' || b.status === 'DP Diterima'
                  ? 'Unit & Driver Ditugaskan'
                  : b.status,
            }
          : b
      )
    );
    showToast('Penugasan unit & kru berhasil disimpan');
  };

  const updateBookingChecklist = (id: string, checklist: TripChecklist) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, checklist } : b))
    );
    showToast('Checklist kondisi unit & BBM tersimpan');
  };

  const isVehicleAvailable = (
    vehicleId: string,
    start: string,
    end: string,
    excludeBookingId?: string
  ) => {
    const veh = vehicles.find((v) => v.id === vehicleId);
    if (!veh || veh.status === 'Servis') return false;
    return !bookings.some(
      (b) =>
        b.id !== excludeBookingId &&
        b.vehicleId === vehicleId &&
        b.status !== 'Dibatalkan' &&
        b.status !== 'Selesai' &&
        datesOverlap(start, end, b.pickupDate, b.returnDate)
    );
  };

  const addExpense = (e: TripExpense) => {
    setExpenses((prev) => [e, ...prev]);
    showToast(`Pengeluaran ${e.type} tercatat`);
  };

  const addArticle = (a: Article) => {
    setArticles((prev) => [a, ...prev]);
    showToast(`Artikel "${a.title}" dipublikasikan`);
  };

  const updateArticle = (a: Article) => {
    setArticles((prev) => prev.map((item) => (item.id === a.id ? a : item)));
    showToast(`Artikel "${a.title}" diperbarui`);
  };

  const deleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((item) => item.id !== id));
    showToast('Artikel dihapus');
  };

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
    showToast('Pengaturan & tarif dinamis tersimpan');
  };

  const resetDemoData = () => {
    setVehicles(SEED_VEHICLES);
    setDrivers(SEED_DRIVERS);
    setBookings(SEED_BOOKINGS);
    setExpenses(SEED_EXPENSES);
    setArticles(SEED_ARTICLES);
    setSettings(DEFAULT_SETTINGS);
    setCurrentUser(DEFAULT_USER);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Data demo berhasil direset ke kondisi awal');
  };

  return (
    <AppContext.Provider
      value={{
        page,
        setPage,
        selectedVehicleId,
        setSelectedVehicleId,
        calcPrefill,
        setCalcPrefill,
        openCalculatorWith,
        authModalOpen,
        setAuthModalOpen,
        currentUser,
        loginAs,
        switchRoleQuick,
        toast,
        showToast,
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
        updateBookingChecklist,
        isVehicleAvailable,
        expenses,
        addExpense,
        articles,
        addArticle,
        updateArticle,
        deleteArticle,
        settings,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
