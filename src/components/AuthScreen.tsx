import React, { useState } from 'react';
import { BookOpen, Eye, EyeOff, KeyRound, Lock, Mail, UserCheck } from 'lucide-react';
import type { UserProfile } from '../types/module';

interface AuthScreenProps {
  adminClaimed: boolean;
  defaultAdminName: string;
  defaultAdminEmail: string;
  pendingPasswordChangeUser: UserProfile | null;
  authToken: string | null;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onPasswordChanged: (user: UserProfile) => void;
  onCancelPasswordChange: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  adminClaimed,
  defaultAdminName,
  defaultAdminEmail,
  pendingPasswordChangeUser,
  authToken,
  onAuthenticated,
  onPasswordChanged,
  onCancelPasswordChange,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [adminName, setAdminName] = useState(defaultAdminName || 'Yahya, S.Pd.I');
  const [adminEmail, setAdminEmail] = useState(defaultAdminEmail || 'ppgyahya2025@gmail.com');
  const [adminSchool, setAdminSchool] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal masuk ke sistem.');
        return;
      }
      if (data.user?.mustChangePassword) {
        setCurrentPassword(password);
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (adminPassword.length < 6) {
      setErrorMsg('Kata sandi Admin minimal harus 6 karakter.');
      return;
    }
    if (adminPassword !== adminConfirmPassword) {
      setErrorMsg('Konfirmasi kata sandi Admin tidak cocok.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/setup-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: adminName,
          email: adminEmail,
          schoolName: adminSchool,
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal mengaktifkan akun Admin.');
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (newPassword.length < 6) {
      setErrorMsg('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    if (newPassword === currentPassword) {
      setErrorMsg('Kata sandi baru wajib berbeda dari kata sandi awal yang diberikan Admin.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal memperbarui kata sandi.');
        return;
      }
      onPasswordChanged(data.user);
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-3xl overflow-hidden shadow-2xl">
        {/* Left Informational Panel matching reference gradient */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between border-r border-amber-500/20">
          <div>
            <div className="flex items-center gap-3.5 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shrink-0 flex items-center justify-center shadow-lg overflow-hidden">
                {!imgFailed ? (
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-11-06_at_14.02.52_13a10164.jpeg"
                    alt="Foto Profil Yahya, S.Pd.I"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-top rounded-[10px]"
                  />
                ) : (
                  <BookOpen className="w-6 h-6 text-slate-950" />
                )}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">
                  Kurikulum Merdeka · Deep Learning
                </p>
                <h2 className="font-serif-title text-lg font-bold text-amber-100">
                  MODUL AJAR SD/MI
                </h2>
              </div>
            </div>

            <div className="space-y-3 border-t border-teal-800/80 pt-6 text-xs text-teal-100">
              <div className="flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Satu tautan aplikasi terpusat untuk akses Admin dan seluruh Guru PAI SD/MI.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <KeyRound className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Guru login menggunakan email &amp; sandi dari Admin, lalu wajib mengubah sandi sendiri pada login pertama.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          {pendingPasswordChangeUser ? (
            <div>
              <div className="mb-6">
                <p className="text-xs font-extrabold text-amber-700 uppercase tracking-wider mb-1">
                  Keamanan Akun Guru
                </p>
                <h2 className="font-serif-title text-2xl font-bold text-slate-900">
                  Wajib Ubah Kata Sandi Sendiri
                </h2>
                <p className="text-sm text-slate-600 mt-1.5">
                  Halo <span className="font-semibold text-slate-900">{pendingPasswordChangeUser.name}</span>, demi keamanan akun, Anda wajib mengganti kata sandi awal yang diberikan Admin sebelum mengakses Modul Ajar.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Kata Sandi Awal (dari Admin)
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Masukkan kata sandi awal"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Kata Sandi Baru Anda (min. 6 karakter)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Buat kata sandi pribadi baru"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Ulangi Kata Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Ketik ulang kata sandi baru"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-bold rounded-xl shadow-md transition disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Menyimpan...' : 'Simpan Sandi Baru & Masuk'}
                  </button>
                  <button
                    type="button"
                    onClick={onCancelPasswordChange}
                    className="px-4 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium rounded-xl transition cursor-pointer"
                  >
                    Keluar
                  </button>
                </div>
              </form>
            </div>
          ) : !adminClaimed ? (
            <div>
              <div className="mb-6">
                <p className="text-xs font-extrabold text-amber-700 uppercase tracking-wider mb-1">
                  Aktivasi Pertama (1x Untuk Selamanya)
                </p>
                <h2 className="font-serif-title text-2xl font-bold text-slate-900">
                  Aktivasi Akun Admin Utama
                </h2>
                <p className="text-sm text-slate-600 mt-1.5">
                  Atur kata sandi permanen untuk Admin <span className="font-semibold text-slate-900">Yahya, S.Pd.I</span>. Setelah diaktifkan, akun tersimpan selamanya secara terpusat.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSetupAdmin} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Admin</label>
                    <input
                      type="text"
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Login Admin</label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nama Sekolah / Madrasah Induk (Opsional)
                  </label>
                  <input
                    type="text"
                    value={adminSchool}
                    onChange={(e) => setAdminSchool(e.target.value)}
                    placeholder="Contoh: SD Negeri / MI ..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Kata Sandi Admin</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Buat sandi Admin (min. 6 karakter)"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Konfirmasi Sandi</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={adminConfirmPassword}
                      onChange={(e) => setAdminConfirmPassword(e.target.value)}
                      placeholder="Ulangi sandi Admin"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-5 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-bold rounded-xl shadow-md transition disabled:opacity-60 cursor-pointer"
                >
                  {loading ? 'Mengaktifkan Akun Admin...' : 'Aktifkan Akun Admin Permanen'}
                </button>
              </form>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <p className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider mb-1">
                  Akses Terpadu Admin &amp; Guru
                </p>
                <h2 className="font-serif-title text-2xl font-bold text-slate-900">
                  Masuk ke Aplikasi
                </h2>
                <p className="text-sm text-slate-600 mt-1.5">
                  Silakan masuk menggunakan email dan kata sandi yang sudah terdaftar.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-5 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-bold rounded-xl shadow-md transition disabled:opacity-60 cursor-pointer"
                >
                  {loading ? 'Memverifikasi...' : 'Masuk ke Aplikasi'}
                </button>
              </form>

              <p className="mt-6 text-xs text-slate-500 leading-relaxed">
                Belum memiliki akun guru? Hubungi Admin <span className="font-semibold text-slate-700">Yahya, S.Pd.I</span> WA : 085753674003
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
