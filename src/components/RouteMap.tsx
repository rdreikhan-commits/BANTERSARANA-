import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { RouteStop } from '../types';

interface RouteMapProps {
  pickup: RouteStop;
  waypoints: RouteStop[];
  destination: RouteStop;
  polyline: [number, number][];
  isFallback: boolean;
  pinMode: 'none' | 'pickup' | 'waypoint' | 'destination';
  onMapClick: (lat: number, lng: number) => void;
}

function makeIcon(label: string, color: string, pulse = false) {
  return L.divIcon({
    className: '',
    html: `<div class="custom-pin ${pulse ? 'custom-pin-pulse' : ''}" style="width:32px;height:32px;background:${color};">${label}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
}

export function RouteMap({
  pickup,
  waypoints,
  destination,
  polyline,
  isFallback,
  pinMode,
  onMapClick,
}: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onClickRef = useRef(onMapClick);
  const pinModeRef = useRef(pinMode);

  useEffect(() => {
    onClickRef.current = onMapClick;
    pinModeRef.current = pinMode;
  }, [onMapClick, pinMode]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [pickup.lat, pickup.lng],
      zoom: 10,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (pinModeRef.current !== 'none') {
        onClickRef.current(e.latlng.lat, e.latlng.lng);
      }
    });

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Polyline
    if (polyline.length >= 2) {
      L.polyline(polyline, {
        color: isFallback ? '#F59E0B' : '#EF4444',
        weight: 5,
        opacity: 0.9,
        dashArray: isFallback ? '10, 8' : undefined,
      }).addTo(group);
    }

    // Pickup Marker (Navy)
    L.marker([pickup.lat, pickup.lng], { icon: makeIcon('A', '#0F172A') })
      .bindPopup(`<strong>Titik Jemput</strong><br/>${pickup.label}`)
      .addTo(group);

    // Waypoints (Blue)
    waypoints.forEach((wp, idx) => {
      L.marker([wp.lat, wp.lng], { icon: makeIcon(String(idx + 1), '#2563EB') })
        .bindPopup(`<strong>Singgah ${idx + 1}</strong><br/>${wp.label}`)
        .addTo(group);
    });

    // Destination (Coral Red pulsing)
    L.marker([destination.lat, destination.lng], { icon: makeIcon('B', '#EF4444', true) })
      .bindPopup(`<strong>Tujuan Akhir</strong><br/>${destination.label}`)
      .addTo(group);

    const allPts: [number, number][] = [
      [pickup.lat, pickup.lng],
      ...waypoints.map((w): [number, number] => [w.lat, w.lng]),
      [destination.lat, destination.lng],
    ];
    if (polyline.length >= 2) {
      const bounds = L.latLngBounds(polyline);
      map.fitBounds(bounds, { padding: [46, 46], maxZoom: 14 });
    } else if (allPts.length >= 2) {
      map.fitBounds(L.latLngBounds(allPts), { padding: [46, 46], maxZoom: 14 });
    }
  }, [pickup, waypoints, destination, polyline, isFallback]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
      <div
        ref={containerRef}
        className={`h-[320px] w-full sm:h-[400px] ${
          pinMode !== 'none' ? 'cursor-crosshair' : ''
        }`}
      />
      {pinMode !== 'none' && (
        <div className="pointer-events-none absolute top-3 left-1/2 z-[400] -translate-x-1/2 rounded-full bg-slate-900/90 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
          Klik peta untuk menempatkan titik{' '}
          {pinMode === 'pickup' ? 'Jemput' : pinMode === 'waypoint' ? 'Singgah' : 'Tujuan'}
        </div>
      )}
      {isFallback && (
        <div className="absolute right-3 bottom-3 z-[400] rounded-full bg-amber-100/95 px-3 py-1 text-[11px] font-bold text-amber-800 shadow-sm">
          Mode estimasi jarak garis jalan (offline fallback)
        </div>
      )}
    </div>
  );
}
