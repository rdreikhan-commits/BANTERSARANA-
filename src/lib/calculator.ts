import { AppSettings, BookingEstimate, RouteStop, Vehicle } from '../types';

export interface RouteResult {
  distanceKm: number;
  durationMinutes: number;
  coordinates: [number, number][]; // [lat, lng]
  isFallback: boolean;
}

export function haversineKm(a: RouteStop, b: RouteStop): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

function buildFallbackRoute(stops: RouteStop[]): RouteResult {
  let rawKm = 0;
  const coords: [number, number][] = [];
  for (let i = 0; i < stops.length; i++) {
    coords.push([stops[i].lat, stops[i].lng]);
    if (i > 0) {
      // Road factor ~1.32x for West Java mountainous terrain
      rawKm += haversineKm(stops[i - 1], stops[i]) * 1.32;
    }
  }
  const distanceKm = Math.round(rawKm * 10) / 10;
  // Assume ~48 km/h average coach speed
  const durationMinutes = Math.round((distanceKm / 48) * 60);
  return { distanceKm, durationMinutes, coordinates: coords, isFallback: true };
}

export async function fetchRoadRoute(stops: RouteStop[]): Promise<RouteResult> {
  if (stops.length < 2) {
    return { distanceKm: 0, durationMinutes: 0, coordinates: [], isFallback: false };
  }
  const coordStr = stops.map((s) => `${s.lng},${s.lat}`).join(';');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (!res.ok) throw new Error('OSRM failed');
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route) throw new Error('No route');
    const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
    const durationMinutes = Math.round(route.duration / 60);
    const coordinates: [number, number][] = route.geometry.coordinates.map(
      ([lng, lat]: [number, number]) => [lat, lng]
    );
    return { distanceKm, durationMinutes, coordinates, isFallback: false };
  } catch {
    clearTimeout(timeout);
    return buildFallbackRoute(stops);
  }
}

export async function geocodeSearch(query: string): Promise<RouteStop[]> {
  if (!query.trim() || query.trim().length < 3) return [];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=id&q=${encodeURIComponent(query)}`,
      {
        signal: controller.signal,
        headers: { 'Accept-Language': 'id' },
      }
    );
    clearTimeout(timeout);
    if (!res.ok) return [];
    const items = await res.json();
    return items.map((item: { place_id: number; display_name: string; lat: string; lon: string }) => ({
      id: `nom-${item.place_id}`,
      label: item.display_name.split(',').slice(0, 3).join(','),
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    }));
  } catch {
    clearTimeout(timeout);
    return [];
  }
}

export function diffDaysInclusive(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

export function calculateEstimate(params: {
  vehicle: Vehicle;
  oneWayKm: number;
  oneWayMinutes: number;
  roundTrip: boolean;
  pickupDate: string;
  returnDate: string;
  includeTollEstimate: boolean;
  settings: AppSettings;
  isFallbackRoute: boolean;
  fuelTypeOverride?: 'BBM Subsidi' | 'Dexlite';
}): BookingEstimate {
  const {
    vehicle,
    oneWayKm,
    oneWayMinutes,
    roundTrip,
    pickupDate,
    returnDate,
    includeTollEstimate,
    settings,
    isFallbackRoute,
    fuelTypeOverride,
  } = params;

  const days = diffDaysInclusive(pickupDate, returnDate);
  const fuelType = fuelTypeOverride ?? settings.activeFuelType;
  const fuelPricePerLiter =
    fuelType === 'BBM Subsidi' ? settings.fuelSubsidiPrice : settings.dexlitePrice;

  const roundTripRawKm = roundTrip ? oneWayKm * 2 : oneWayKm;
  const bufferPercent = settings.routeBufferPercent;
  const totalDistanceKm = Math.round(roundTripRawKm * (1 + bufferPercent / 100) * 10) / 10;
  const estimatedMinutes = Math.round((roundTrip ? oneWayMinutes * 2 : oneWayMinutes) * (1 + bufferPercent / 200));

  const fuelLiters = Math.round((totalDistanceKm / Math.max(1, vehicle.fuelRatioKmPerL)) * 10) / 10;
  const fuelCost = Math.round((fuelLiters * fuelPricePerLiter) / 1000) * 1000;

  const vehicleSubtotal = vehicle.pricePerDay * days;
  const crewAllowance = vehicle.crewAllowancePerDay * days;
  const tollParkingEstimate = includeTollEstimate
    ? Math.round((totalDistanceKm * settings.tollPerKmEstimate) / 1000) * 1000
    : 0;

  const baseSum = vehicleSubtotal + fuelCost + crewAllowance + tollParkingEstimate;
  const highSeasonMarkupPercent = settings.highSeasonActive ? settings.highSeasonMarkupPercent : 0;
  const highSeasonMarkupAmount = Math.round((baseSum * highSeasonMarkupPercent) / 100 / 1000) * 1000;

  const totalPrice = baseSum + highSeasonMarkupAmount;
  const dpAmount = Math.round((totalPrice * 0.3) / 1000) * 1000;

  return {
    oneWayKm,
    roundTripRawKm: Math.round(roundTripRawKm * 10) / 10,
    bufferPercent,
    totalDistanceKm,
    estimatedMinutes,
    fuelLiters,
    fuelPricePerLiter,
    fuelType,
    fuelCost,
    days,
    vehicleSubtotal,
    crewAllowance,
    tollParkingEstimate,
    highSeasonMarkupPercent,
    highSeasonMarkupAmount,
    totalPrice,
    dpAmount,
    isFallbackRoute,
  };
}
