import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, Truck, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginAs, switchRoleQuick, currentUser } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [agreed, setAgreed] = useState(true);

  if (!authModalOpen) return null;

  const strength =
    password.length >= 10 && /[A-Z]/.test(password) && /\d/.test(password)
      ? 4
      : password.length >= 8
      ? 3
      : password.length >= 5
      ? 2
      : password.length > 0
      ? 1
      : 0;

  const strengthLabel = ['', 'Lemah', 'Cukup', 'Baik', 'Kuat'][strength];
  const strengthColor = ['', 'text-red-500', 'text-amber-500', 'text-blue-600', 'text-emerald-600'][strength];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAs({
      name: name.trim() || (mode === 'login' ? currentUser.name : 'Pelanggan Baru'),
      email: email.trim() || 'pelanggan@busbanter.id',
      phone: phone.trim() || '0812-3456-7890',
      role: 'customer',
    });
  };

  return (
    <div className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="animate-fade-up relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm hover:bg-white"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Visual Header inspired by mobile ref 1 */}
        <div className="relative overflow-hidden bg-gradient-to-b from-slate-100 to-white px-6 pt-7 pb-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {mode === 'signup' ? (
              <>
                Buat Akun <span className="text-red-500">Banter</span>
              </>
            ) : (
              <>
                Masuk ke <span className="text-red-500">Bus Banter</span>
              </>
            )}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Simpan riwayat booking, lacak status trip, dan download E-Invoice otomatis.
          </p>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-50">
            <img
              src="/images/hero-bus.jpg"
              alt="Bus Banter Garut"
              className="h-28 w-full object-cover object-center"
            />
          </div>
        </div>

        <div className="px-6 pb-6">
          {/* Quick Demo Role Switcher */}
          <div className="mb-5">
            <p className="mb-2 text-[11px] font-bold tracking-wide text-slate-400 uppercase">
              Akses Cepat Demo Peran
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { role: 'customer', label: 'Pelanggan', icon: User, desc: 'Booking & Maps' },
                  { role: 'driver', label: 'Driver', icon: Truck, desc: 'Tugas & BBM' },
                  { role: 'admin', label: 'Admin', icon: ShieldCheck, desc: 'CRM & Harga' },
                ] as { role: UserRole; label: string; icon: React.ComponentType<{ className?: string }>; desc: string }[]
              ).map((item) => {
                const Icon = item.icon;
                const active = currentUser.role === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => switchRoleQuick(item.role)}
                    className={`cursor-pointer rounded-2xl border p-2.5 text-center transition ${
                      active
                        ? 'border-red-500 bg-red-50/70 text-red-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="mx-auto h-4 w-4" />
                    <div className="mt-1 text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-slate-400">{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-4 flex rounded-full bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 cursor-pointer rounded-full py-2 transition ${
                mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Daftar Pelanggan
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 cursor-pointer rounded-full py-2 transition ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Masuk
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <>
                <div className="relative">
                  <User className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap / instansi"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pr-4 pl-10 text-sm outline-none focus:border-red-400 focus:bg-white"
                    required
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="No. WhatsApp (OTP simulasi)"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pr-4 pl-10 text-sm outline-none focus:border-red-400 focus:bg-white"
                    required
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pr-4 pl-10 text-sm outline-none focus:border-red-400 focus:bg-white"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pr-10 pl-10 text-sm outline-none focus:border-red-400 focus:bg-white"
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute top-3.5 right-3.5 cursor-pointer text-slate-400 hover:text-slate-600"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {mode === 'signup' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Kekuatan password</span>
                  <span className={`font-bold ${strengthColor}`}>{strengthLabel}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-1.5 rounded-full transition-colors ${
                        lvl <= strength ? 'bg-red-500' : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-2 pt-1 text-xs text-slate-500">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 accent-red-500"
                required
              />
              <span>
                Saya menyetujui <strong className="text-slate-800">Ketentuan Layanan</strong> &amp;{' '}
                <strong className="text-slate-800">Kebijakan Privasi</strong> PT. Banter Sarana Prima.
              </span>
            </label>

            <button
              type="submit"
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-red-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-500/25 transition hover:bg-red-600"
            >
              <span>{mode === 'signup' ? 'Daftar Sekarang' : 'Masuk'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
