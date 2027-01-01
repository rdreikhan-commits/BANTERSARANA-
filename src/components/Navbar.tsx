import React from 'react';
import {
  Bus,
  Calculator,
  CalendarCheck,
  Home,
  LayoutDashboard,
  ShieldCheck,
  Truck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppPage, UserRole } from '../types';

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  if (inverted) {
    return (
      <div className="inline-flex items-center rounded-2xl bg-white px-3 py-2 shadow-sm select-none">
        <img
          src="/images/logo-banter.png"
          alt="Logo PT. Banter Sarana Prima"
          className="h-9 w-auto object-contain"
        />
      </div>
    );
  }
  return (
    <div className="flex items-center select-none">
      <img
        src="/images/logo-banter.png"
        alt="Logo PT. Banter Sarana Prima"
        className="h-9 w-auto object-contain sm:h-10"
      />
    </div>
  );
}

const ROLE_META: Record<UserRole, { label: string; short: string; target: AppPage }> = {
  customer: { label: 'Pelanggan', short: 'User', target: 'home' },
  driver: { label: 'Driver', short: 'Driver', target: 'driver' },
  admin: { label: 'Admin / Owner', short: 'Admin', target: 'admin' },
};

export function TopNavbar() {
  const { page, setPage, currentUser, switchRoleQuick, setAuthModalOpen, bookings } = useApp();

  const pendingCount = bookings.filter((b) => b.status === 'Menunggu Verifikasi').length;

  const navItems: { id: AppPage; label: string }[] = [
    { id: 'home', label: 'Beranda' },
    { id: 'fleet', label: 'Armada' },
    { id: 'calculator', label: 'Peta & BBM' },
    { id: 'bookings', label: 'Pesanan' },
    { id: 'articles', label: 'Artikel' },
    { id: 'about', label: 'Tentang' },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button onClick={() => setPage('home')} className="cursor-pointer text-left">
          <BrandLogo />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Role Switcher (Desktop & Tablet) */}
          <div className="hidden items-center rounded-full border border-slate-200 bg-slate-50 p-1 sm:flex">
            {(['customer', 'driver', 'admin'] as UserRole[]).map((role) => {
              const active =
                currentUser.role === role &&
                (role === 'customer'
                  ? page !== 'driver' && page !== 'admin'
                  : page === ROLE_META[role].target);
              return (
                <button
                  key={role}
                  onClick={() => switchRoleQuick(role)}
                  className={`relative cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {ROLE_META[role].short}
                  {role === 'admin' && pendingCount > 0 && (
                    <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setAuthModalOpen(true)}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 md:inline-flex"
            title="Akun & Demo Role"
          >
            {currentUser.role === 'admin' ? (
              <ShieldCheck className="h-3.5 w-3.5 text-red-500" />
            ) : currentUser.role === 'driver' ? (
              <Truck className="h-3.5 w-3.5 text-blue-600" />
            ) : (
              <User className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span className="max-w-[90px] truncate">{ROLE_META[currentUser.role].short}</span>
          </button>

          <button
            onClick={() => setPage('calculator')}
            className="cursor-pointer rounded-full bg-red-500 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-red-500/25 transition hover:bg-red-600 active:scale-[0.98] sm:text-sm"
          >
            Pesan Bus
          </button>
        </div>
      </div>
    </header>
  );
}

/**
 * Floating Glassmorphism Bottom Navigation Bar (Mobile only)
 * Inspired directly by reference images 1, 2 (red pill active state on dark glass dock)
 * and reference image 3 Design Tips: max 5 items, >=48px tap target, consistent icons.
 */
export function BottomNavDock() {
  const { page, setPage, currentUser, setAuthModalOpen } = useApp();

  const items: { id: AppPage | 'account'; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'fleet', label: 'Armada', icon: Bus },
    { id: 'calculator', label: 'Rute', icon: Calculator },
    { id: 'bookings', label: 'Pesanan', icon: CalendarCheck },
    currentUser.role === 'admin'
      ? { id: 'admin', label: 'Admin', icon: LayoutDashboard }
      : currentUser.role === 'driver'
      ? { id: 'driver', label: 'Driver', icon: Truck }
      : { id: 'account', label: 'Akun', icon: User },
  ];

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 lg:hidden">
      <nav
        aria-label="Navigasi utama mobile"
        className="glass-dock pointer-events-auto flex w-full max-w-[420px] items-center justify-between gap-1 rounded-full p-1.5"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.id !== 'account' && page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'account') setAuthModalOpen(true);
                else setPage(item.id);
              }}
              className={`flex h-12 min-w-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-xs font-bold transition-all duration-200 ${
                active
                  ? 'bg-red-500 px-4 text-white shadow-md shadow-red-500/35'
                  : 'text-slate-200/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {active && <span className="whitespace-nowrap">{item.label}</span>}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
