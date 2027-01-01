# Bus Banter Garut — Web App (`PT. Banter Sarana Prima`)

Aplikasi web booking armada pariwisata responsif (desktop & mobile dengan *floating glassmorphism bottom navigation*) untuk **PT. Banter Sarana Prima / Bus Banter Garut**, mencakup:

- **Sisi Pelanggan:** Beranda, Katalog & Detail Armada (6 unit resmi), Peta Interaktif (**Leaflet + OpenStreetMap + OSRM**), Multi-titik Singgah, Kalkulator Estimasi Jarak & Biaya BBM transparan (`BBM Subsidi` / `Dexlite`), Formulir Booking 10 Kategori Layanan, Lacak Status & E-Invoice siap cetak/PDF, Integrasi WhatsApp, serta Artikel Wisata Garut.
- **Sisi Driver & Kru:** Jadwal Tugas Harian, Navigasi langsung Google Maps dari pool (`Jl. Terusan Pembangunan No. 56, Garut`), Checklist Kondisi Unit & BBM, serta Laporan Pengeluaran Lapangan (`BBM Aktual`, `Tol`, `Parkir`, `Darurat`).
- **Sisi Management (Admin & Owner):** Dashboard Analitik & Grafik Estimasi vs Realisasi BBM, Manajemen Booking & Penugasan Kru, Kalender Ketersediaan Anti-Bentrok, CRUD Armada & Driver, Pengaturan Harga BBM Dinamis & High Season, Rekap Keuangan (Export CSV), serta CMS Artikel.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build Produksi & Deploy Vercel

```bash
npm run build
```

Project ini menggunakan **Vite + React + TypeScript + Tailwind CSS v4** — siap langsung di-import ke Vercel dengan pengaturan default:
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
