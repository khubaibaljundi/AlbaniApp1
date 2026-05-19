'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, BookOpen, UserPlus, LogIn, ChevronLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { usePengajarAuth } from '@/lib/pengajar-auth-context';
import { stafData } from '@/lib/mock-data';

type Mode = 'choice' | 'login' | 'register';

export default function PengajarLoginPage() {
  const { pengajar, isLoading, login, register, allAccounts } = usePengajarAuth();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('choice');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Login form
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  // Register form
  const [regForm, setRegForm] = useState({
    id: '', nama: '', email: '', password: '', confirmPassword: '',
  });

  useEffect(() => {
    if (!isLoading && pengajar) router.replace('/pengajar/beranda');
  }, [pengajar, isLoading, router]);

  if (isLoading || pengajar) return null;

  // ---- Lookup pengajar staff list ----
  const pengajarStaf = stafData.filter(s => s.kategori.includes('Pengajar'));

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const accounts = allAccounts();
    const found = accounts.find(
      a => a.email.toLowerCase() === loginForm.email.toLowerCase() && a.passwordHash === loginForm.password
    );
    if (!found) { setError('Email atau password salah.'); return; }
    login(found);
    router.replace('/pengajar/beranda');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!regForm.id || !regForm.nama || !regForm.email || !regForm.password) {
      setError('Semua kolom wajib diisi.'); return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError('Password tidak cocok.'); return;
    }
    if (regForm.password.length < 6) {
      setError('Password minimal 6 karakter.'); return;
    }
    // Validate ID is a pengajar
    const matchStaf = pengajarStaf.find(s => s.id === regForm.id);
    if (!matchStaf) {
      setError('ID Staf tidak ditemukan atau bukan kategori Pengajar.'); return;
    }
    const result = register({ id: regForm.id, nama: regForm.nama, email: regForm.email, password: regForm.password, staffId: regForm.id });
    if (!result.ok) { setError(result.error || 'Gagal mendaftar.'); return; }
    setSuccess('Akun berhasil dibuat! Silakan login.');
    setMode('login');
    setLoginForm({ email: regForm.email, password: '' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30 mb-4">
            <BookOpen className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Portal Pengajar</h1>
          <p className="text-slate-400 text-sm mt-1">Ma'had Imam Al-Albani</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">

          {/* === CHOICE === */}
          {mode === 'choice' && (
            <div className="space-y-4">
              <p className="text-slate-300 text-sm text-center mb-6">Selamat datang. Pilih aksi untuk melanjutkan.</p>
              <button onClick={() => { setError(''); setMode('login'); }}
                className="w-full flex items-center gap-4 px-5 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 transition-all text-white font-medium shadow-lg shadow-blue-600/20 group">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <LogIn className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="font-semibold">Masuk</p>
                  <p className="text-xs text-blue-200">Sudah punya akun pengajar</p>
                </div>
              </button>
              <button onClick={() => { setError(''); setMode('register'); }}
                className="w-full flex items-center gap-4 px-5 py-4 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 transition-all text-white font-medium group">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="font-semibold">Daftar Akun</p>
                  <p className="text-xs text-slate-400">Buat akun baru dengan ID Staf</p>
                </div>
              </button>
              <p className="text-center text-xs text-slate-500 pt-2">Hanya pengajar terdaftar yang dapat mengakses portal ini</p>
            </div>
          )}

          {/* === LOGIN === */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <button type="button" onClick={() => { setError(''); setSuccess(''); setMode('choice'); }}
                className="flex items-center gap-1 text-slate-400 hover:text-slate-200 text-sm transition-colors mb-4">
                <ChevronLeft className="w-4 h-4" /> Kembali
              </button>
              <h2 className="text-white font-bold text-lg">Masuk</h2>
              {success && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" /> {success}
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
                <input type="email" required value={loginForm.email}
                  onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="nama@albani.sch.id"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} required value={loginForm.password}
                    onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm pr-10 transition-all" />
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all shadow-lg shadow-blue-600/20 mt-2">
                Masuk
              </button>
              <p className="text-center text-xs text-slate-500">
                Belum punya akun?{' '}
                <button type="button" onClick={() => { setError(''); setSuccess(''); setMode('register'); }}
                  className="text-blue-400 hover:text-blue-300 underline">Daftar di sini</button>
              </p>
            </form>
          )}

          {/* === REGISTER === */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <button type="button" onClick={() => { setError(''); setMode('choice'); }}
                className="flex items-center gap-1 text-slate-400 hover:text-slate-200 text-sm transition-colors mb-2">
                <ChevronLeft className="w-4 h-4" /> Kembali
              </button>
              <h2 className="text-white font-bold text-lg">Daftar Akun Pengajar</h2>
              <p className="text-xs text-slate-400 pb-1">ID Staf harus sesuai dengan data pengajar di sistem.</p>
              {error && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">ID Staf</label>
                <input required value={regForm.id}
                  onChange={e => setRegForm(f => ({ ...f, id: e.target.value }))}
                  placeholder="cth: GR-005"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono" />
                <p className="text-[10px] text-slate-500 mt-1">ID dapat dilihat dari administrator sekolah</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Nama Lengkap</label>
                <input required value={regForm.nama}
                  onChange={e => setRegForm(f => ({ ...f, nama: e.target.value }))}
                  placeholder="Muhammad Khubaib Al Jundi"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
                <input type="email" required value={regForm.email}
                  onChange={e => setRegForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="nama@albani.sch.id"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} required value={regForm.password}
                    onChange={e => setRegForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="Min. 6 karakter"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm pr-10" />
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Konfirmasi Password</label>
                <input type="password" required value={regForm.confirmPassword}
                  onChange={e => setRegForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  placeholder="Ulangi password"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              </div>
              <button type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all shadow-lg shadow-blue-600/20 mt-2">
                Buat Akun
              </button>
              {/* Hint list */}
              <div className="border border-white/8 rounded-xl p-3 mt-2">
                <p className="text-[10px] font-semibold text-slate-400 mb-1.5">ID Pengajar yang tersedia (contoh):</p>
                <div className="grid grid-cols-2 gap-1 max-h-32 overflow-y-auto">
                  {pengajarStaf.slice(0, 10).map(s => (
                    <button key={s.id} type="button"
                      onClick={() => setRegForm(f => ({ ...f, id: s.id, nama: s.nama }))}
                      className="text-left px-2 py-1 rounded-lg hover:bg-white/8 transition-colors">
                      <p className="text-[10px] font-mono text-blue-400">{s.id}</p>
                      <p className="text-[9px] text-slate-400 truncate">{s.nama}</p>
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
