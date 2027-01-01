import React from 'react';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from './Navbar';
import { useApp } from '../context/AppContext';
import { buildWhatsAppLink } from '../lib/format';

export function Footer() {
  const { settings, setPage } = useApp();

  return (
    <footer className="no-print mt-16 bg-[#0F172A] pb-28 text-slate-300 lg:pb-10">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo inverted />
            <p className="text-sm leading-relaxed text-slate-400">
              Layanan bus &amp; mobil pariwisata resmi sejak 1989 di Kabupaten Garut.{' '}
              <span className="italic text-slate-300">&ldquo;{settings.motto}&rdquo;</span>
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-red-500 hover:text-white"
                aria-label="Instagram Bus Banter"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={settings.facebook}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-red-500 hover:text-white"
                aria-label="Facebook Bus Banter"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={buildWhatsAppLink(
                  settings.whatsapp,
                  'Halo Bus Banter Garut, saya ingin konsultasi pemesanan armada.'
                )}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-emerald-500 hover:text-white"
                aria-label="WhatsApp Bus Banter"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold text-white">Navigasi</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button onClick={() => setPage('home')} className="cursor-pointer hover:text-white">
                  Beranda
                </button>
              </li>
              <li>
                <button onClick={() => setPage('fleet')} className="cursor-pointer hover:text-white">
                  Katalog Armada
                </button>
              </li>
              <li>
                <button onClick={() => setPage('calculator')} className="cursor-pointer hover:text-white">
                  Peta &amp; Kalkulator BBM
                </button>
              </li>
              <li>
                <button onClick={() => setPage('bookings')} className="cursor-pointer hover:text-white">
                  Lacak Pesanan &amp; Invoice
                </button>
              </li>
              <li>
                <button onClick={() => setPage('articles')} className="cursor-pointer hover:text-white">
                  Artikel Wisata Garut
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold text-white">Portal Operasional</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button onClick={() => setPage('about')} className="cursor-pointer hover:text-white">
                  Tentang PT. Banter Sarana Prima
                </button>
              </li>
              <li>
                <button onClick={() => setPage('driver')} className="cursor-pointer hover:text-white">
                  Portal Driver &amp; Kru
                </button>
              </li>
              <li>
                <button onClick={() => setPage('admin')} className="cursor-pointer hover:text-white">
                  Dashboard Admin &amp; Owner
                </button>
              </li>
            </ul>
            <p className="mt-4 text-xs text-slate-500">
              Direktur Utama: <span className="text-slate-300">{settings.directorName}</span>
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold text-white">Kantor &amp; Pool</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-red-400" />
                <a
                  href={buildWhatsAppLink(settings.whatsapp, 'Halo Bus Banter Garut!')}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  {settings.phoneDisplay} (WA)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-red-400" />
                <span>{settings.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.companyName} — {settings.brandName}. Seluruh hak cipta dilindungi.</p>
          <p>Data profil bersumber dari mobilpariwisatagarut.com (tarif &amp; BBM simulasi dinamis).</p>
        </div>
      </div>
    </footer>
  );
}
