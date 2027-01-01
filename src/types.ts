export type UserRole = 'customer' | 'driver' | 'admin';

export type VehicleCategory = 'Big Bus' | 'Medium Bus' | 'Minibus' | 'Van';

export type VehicleStatus = 'Tersedia' | 'Berjalan' | 'Servis';

export type ServiceType =
  | 'Wisata'
  | 'Ziarah Wali Songo'
  | 'Study Tour'
  | 'Drop Mudik Lebaran'
  | 'Antar Jemput Bandara'
  | 'Acara Besanan Pengantin'
  | 'Family Gathering'
  | 'Study Banding'
  | 'Kunjungan Industri'
  | 'Wisata Religi';

export type BookingStatus =
  | 'Menunggu Verifikasi'
  | 'DP Diterima'
  | 'Unit & Driver Ditugaskan'
  | 'Berjalan'
  | 'Selesai'
  | 'Dibatalkan';

export interface RouteStop {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  brand: string;
  plateNumber: string;
  capacity: number;
  seatSets: number; // "Jumlah Set" from mobilpariwisatagarut.com
  fuelRatioKmPerL: number; // km / liter
  pricePerDay: number; // IDR
  crewAllowancePerDay: number; // uang jalan kru / hari
  facilities: string[];
  description: string;
  image: string;
  status: VehicleStatus;
  rating: number;
  reviewCount: number;
  popular?: boolean;
  year: number;
  maintenanceNote?: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  role: 'Driver Utama' | 'Driver Cadangan' | 'Kondektur';
  simType: string;
  simExpiry: string;
  status: 'Tersedia' | 'Bertugas' | 'Libur';
  experienceYears: number;
  avatarInitials: string;
  rating: number;
}

export interface TripChecklist {
  odometerStart?: number;
  odometerEnd?: number;
  fuelLevelStart?: number; // %
  fuelLevelEnd?: number; // %
  conditionNote?: string;
  photoPreview?: string;
  checkedAt?: string;
}

export interface TripExpense {
  id: string;
  bookingId: string;
  type: 'BBM Aktual' | 'Tol' | 'Parkir' | 'Darurat';
  amount: number;
  liters?: number;
  note: string;
  createdAt: string;
  receiptPreview?: string;
}

export interface BookingEstimate {
  oneWayKm: number;
  roundTripRawKm: number;
  bufferPercent: number;
  totalDistanceKm: number;
  estimatedMinutes: number;
  fuelLiters: number;
  fuelPricePerLiter: number;
  fuelType: 'BBM Subsidi' | 'Dexlite';
  fuelCost: number;
  days: number;
  vehicleSubtotal: number;
  crewAllowance: number;
  tollParkingEstimate: number;
  highSeasonMarkupPercent: number;
  highSeasonMarkupAmount: number;
  totalPrice: number;
  dpAmount: number; // 30%
  isFallbackRoute: boolean;
}

export interface Booking {
  id: string;
  code: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  vehicleId: string;
  serviceType: ServiceType;
  pickupDate: string; // YYYY-MM-DD
  returnDate: string; // YYYY-MM-DD
  pickupStop: RouteStop;
  waypoints: RouteStop[];
  destinationStop: RouteStop;
  roundTrip: boolean;
  includeTollEstimate: boolean;
  extraNotes: string;
  paymentMethod: 'QRIS' | 'Virtual Account' | 'Transfer Bank' | 'E-Wallet';
  paymentProofPreview?: string;
  status: BookingStatus;
  assignedDriverId?: string;
  assignedConductorId?: string;
  estimate: BookingEstimate;
  checklist?: TripChecklist;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: 'Wisata' | 'Pengumuman' | 'Tips';
  excerpt: string;
  content: string;
  image: string;
  publishedAt: string;
  readTime: string;
  destinationPreset?: RouteStop;
}

export interface AppSettings {
  companyName: string;
  brandName: string;
  directorName: string;
  address: string;
  poolLat: number;
  poolLng: number;
  whatsapp: string; // digits only e.g. 6282126973333
  phoneDisplay: string;
  email: string;
  instagram: string;
  facebook: string;
  motto: string;
  fuelSubsidiPrice: number; // Rp/L
  dexlitePrice: number; // Rp/L
  activeFuelType: 'BBM Subsidi' | 'Dexlite';
  routeBufferPercent: number; // default 10%
  highSeasonActive: boolean;
  highSeasonMarkupPercent: number; // e.g. 15%
  tollPerKmEstimate: number; // default Rp650/km
  bankAccountInfo: string;
}

export interface CurrentUser {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  driverId?: string;
}

export type AppPage =
  | 'home'
  | 'fleet'
  | 'calculator'
  | 'bookings'
  | 'articles'
  | 'about'
  | 'driver'
  | 'admin';
