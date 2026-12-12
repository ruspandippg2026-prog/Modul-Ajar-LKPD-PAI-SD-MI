import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  KeyRound,
  Link2,
  Plus,
  Power,
  Share2,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { SavedModuleRecord, UserProfile } from '../types/module';

interface AdminDashboardProps {
  authToken: string;
  appUrl: string;
  currentUser: UserProfile;
  modules: SavedModuleRecord[];
  onSwitchToTeacherMode: () => void;
  onOpenModule: (record: SavedModuleRecord) => void;
  onRefreshModules: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  authToken,
  appUrl,
  currentUser,
  modules,
  onSwitchToTeacherMode,
  onOpenModule,
  onRefreshModules,
}) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create teacher form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [initialPassword, setInitialPassword] = useState('');
  const [nip, setNip] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [creating, setCreating] = useState(false);

  // Newly created teacher invite info
  const [lastCreatedInvite, setLastCreatedInvite] = useState<{
    name: string;
    email: string;
    password: string;
  } | null>(null);

  // Copy states
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  // Inline modal states for reset password & delete confirmation
  const [resetTarget, setResetTarget] = useState<UserProfile | null>(null);
  const [resetNewPass, setResetNewPass] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);
  const [searchTeacher, setSearchTeacher] = useState('');

  const rawAppUrl = appUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  const isPrivateDevUrl = /^https?:\/\/ais-dev-/i.test(rawAppUrl);
  const effectiveAppUrl = isPrivateDevUrl
    ? rawAppUrl.replace(/^(https?:\/\/)ais-dev-/i, '$1ais-pre-')
    : rawAppUrl;

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Gagal memuat daftar akun guru.' });
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [authToken]);

  const handleCopyAppLink = async () => {
    try {
      await navigator.clipboard.writeText(effectiveAppUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setStatusMsg({ type: 'error', text: 'Gagal menyalin link aplikasi.' });
    }
  };

  const handleShareWhatsApp = () => {
    const message = [
      'Assalamu’alaikum Warahmatullahi Wabarakatuh.',
      '',
      'Berikut adalah Tautan Resmi Aplikasi Penyusunan MODUL AJAR SD/MI Kurikulum Merdeka:',
      effectiveAppUrl,
      '',
      'Silakan masuk menggunakan Email dan Kata Sandi yang telah didaftarkan Admin. Setelah berhasil masuk pertama kali, Bapak/Ibu wajib segera mengganti kata sandi pribadi.',
      '',
      'Link ini bersifat permanen, dapat diakses kapan saja dan di mana saja, serta diperbarui secara otomatis.',
    ].join('\n');
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setCreating(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name,
          email,
          password: initialPassword,
          nip,
          schoolName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Gagal membuat akun guru.' });
        return;
      }
      setLastCreatedInvite({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: initialPassword,
      });
      setName('');
      setEmail('');
      setInitialPassword('');
      setNip('');
      setSchoolName('');
      setStatusMsg({ type: 'success', text: `Akun guru ${data.user.name} berhasil dibuat secara permanen.` });
      await fetchUsers();
    } catch {
      setStatusMsg({ type: 'error', text: 'Terjadi kesalahan saat menyimpan akun guru.' });
    } finally {
      setCreating(false);
    }
  };

  const handleCopyInviteText = async () => {
    if (!lastCreatedInvite) return;
    const text = [
      `Assalamu’alaikum Bapak/Ibu ${lastCreatedInvite.name},`,
      `Akun Aplikasi MODUL AJAR SD/MI Anda telah aktif:`,
      `Link Aplikasi Permanen: ${effectiveAppUrl}`,
      `Email Login: ${lastCreatedInvite.email}`,
      `Sandi Awal: ${lastCreatedInvite.password}`,
      `Catatan: Setelah login pertama kali, Bapak/Ibu wajib mengganti kata sandi sendiri.`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const handleToggleActive = async (teacher: UserProfile) => {
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/users/${teacher.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ isActive: !teacher.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Gagal mengubah status akun.' });
        return;
      }
      setStatusMsg({
        type: 'success',
        text: `Akun ${teacher.name} berhasil ${!teacher.isActive ? 'diaktifkan kembali' : 'dinonaktifkan'}.`,
      });
      await fetchUsers();
    } catch {
      setStatusMsg({ type: 'error', text: 'Gagal menghubungi server.' });
    }
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || resetNewPass.length < 6) return;
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/users/${resetTarget.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ resetPassword: resetNewPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Gagal mereset kata sandi.' });
        return;
      }
      setStatusMsg({
        type: 'success',
        text: `Sandi ${resetTarget.name} berhasil direset. Guru wajib mengganti sandi saat login berikutnya.`,
      });
      setResetTarget(null);
      setResetNewPass('');
      await fetchUsers();
    } catch {
      setStatusMsg({ type: 'error', text: 'Gagal menghubungi server.' });
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteTarget) return;
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Gagal menghapus akun guru.' });
        return;
      }
      setStatusMsg({
        type: 'success',
        text: `Akun guru ${deleteTarget.name} beserta datanya telah dihapus permanen.`,
      });
      setDeleteTarget(null);
      await fetchUsers();
      onRefreshModules();
    } catch {
      setStatusMsg({ type: 'error', text: 'Gagal menghubungi server.' });
    }
  };

  const teachersOnly = users.filter((u) => u.role === 'teacher');
  const activeTeachersCount = teachersOnly.filter((u) => u.isActive).length;
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTeacher.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTeacher.toLowerCase()) ||
      u.schoolName.toLowerCase().includes(searchTeacher.toLowerCase()),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Summary & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-start gap-4">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-11-06_at_14.02.52_13a10164.jpeg"
            alt={currentUser.name}
            className="w-14 h-14 rounded-2xl object-cover object-top border-2 border-amber-500 shadow-md shrink-0"
          />
          <div>
            <p className="text-xs font-medium text-teal-700 mb-1">
              Panel Administrasi Terpusat · {currentUser.name}
            </p>
            <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-slate-900">
              Kelola Akun Guru & Tautan Aplikasi
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2 tabular-nums">
              <span>{teachersOnly.length} Akun Guru Terdaftar</span>
              <span aria-hidden="true">·</span>
              <span>{activeTeachersCount} Guru Aktif</span>
              <span aria-hidden="true">·</span>
              <span>{modules.length} Modul Ajar Tersimpan Terpusat</span>
              <span aria-hidden="true">·</span>
              <span>Kuota Akun: Tanpa Batas</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSwitchToTeacherMode}
            className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Beralih ke Mode Guru (Buat Modul)
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-lg border text-sm ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Share Permanent App Link Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-serif-title font-bold text-lg">
              <Link2 className="w-5 h-5 text-teal-700" />
              <h2>Bagikan Tautan Aplikasi ke Guru</h2>
            </div>
            <p className="text-sm text-slate-600 max-w-2xl">
              Gunakan tautan ini untuk login Admin dan seluruh Guru dari perangkat masing-masing.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700 max-w-md truncate">
              {effectiveAppUrl}
            </div>
            <button
              type="button"
              onClick={handleCopyAppLink}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Tersalin' : 'Salin Link'}</span>
            </button>
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-teal-700 text-teal-800 hover:bg-teal-50 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Bagikan ke WhatsApp</span>
            </button>
          </div>
        </div>
        {isPrivateDevUrl && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-xs text-amber-950 leading-relaxed">
            <strong>Penting untuk Akses Guru:</strong> Tautan pratinjau editor (<code className="font-mono">ais-dev-...</code>) bersifat privat dan tidak bisa dibuka di akun guru lain. Tautan di atas otomatis diarahkan ke alamat <strong>Shared App</strong> (<code className="font-mono">ais-pre-...</code>)—pastikan fitur <strong>Share App</strong> sudah diaktifkan di kanan atas editor AI Studio, atau klik tombol <strong>Deploy</strong> untuk mendapatkan tautan publik permanen bagi semua guru.
          </div>
        )}
      </section>

      {/* Main Grid: Add Teacher + Teacher Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create New Teacher Form */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <UserPlus className="w-5 h-5 text-teal-700" />
            <h2 className="font-serif-title text-lg font-bold text-slate-900">
              Daftarkan Akun Guru Baru
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Pendaftaran dilakukan 1x untuk selamanya (kuota tanpa batas). Guru wajib mengubah kata sandi sendiri saat login pertama.
          </p>

          <form onSubmit={handleCreateTeacher} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap & Gelar Guru
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Siti Aminah, S.Pd.I"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Guru (untuk Login)
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="guru@madrasah.sch.id"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kata Sandi Awal (min. 6 karakter)
              </label>
              <input
                type="text"
                required
                minLength={6}
                value={initialPassword}
                onChange={(e) => setInitialPassword(e.target.value)}
                placeholder="Masukkan sandi sementara"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">NIP / NUPTK</label>
                <input
                  type="text"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  placeholder="Opsional"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sekolah / MI</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="SDN / MIN ..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creating}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{creating ? 'Mendaftarkan...' : 'Buat Akun Guru Permanen'}</span>
            </button>
          </form>

          {lastCreatedInvite && (
            <div className="mt-5 p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <p className="font-semibold text-slate-900">
                Kredensial Siap Dikirim ke {lastCreatedInvite.name}:
              </p>
              <div className="font-mono text-slate-700 space-y-0.5">
                <p>Email: {lastCreatedInvite.email}</p>
                <p>Sandi Awal: {lastCreatedInvite.password}</p>
              </div>
              <button
                type="button"
                onClick={handleCopyInviteText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-md font-medium text-slate-800 cursor-pointer"
              >
                {copiedInvite ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedInvite ? 'Undangan Tersalin' : 'Salin Link & Akun untuk Guru'}</span>
              </button>
            </div>
          )}
        </section>

        {/* Teacher Accounts Table */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-700" />
              <h2 className="font-serif-title text-lg font-bold text-slate-900">
                Daftar Hak Akses Admin & Guru
              </h2>
            </div>
            <input
              type="search"
              value={searchTeacher}
              onChange={(e) => setSearchTeacher(e.target.value)}
              placeholder="Cari nama, email, atau sekolah..."
              className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 sm:w-64"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-3">Pengguna</th>
                  <th className="py-2.5 px-3">Sekolah / Peran</th>
                  <th className="py-2.5 px-3">Status & Sandi</th>
                  <th className="py-2.5 px-3 text-right tabular-nums">Modul</th>
                  <th className="py-2.5 pl-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loadingUsers ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      Memuat daftar pengguna...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      Belum ada akun guru yang cocok dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3 align-top">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3 px-3 align-top text-xs text-slate-600">
                        <p className="font-medium text-slate-800">
                          {u.role === 'admin' ? 'Admin Utama & Guru' : 'Guru PAI / Agama'}
                        </p>
                        <p>{u.schoolName || '-'}</p>
                      </td>
                      <td className="py-3 px-3 align-top text-xs">
                        <p className={u.isActive ? 'font-semibold text-emerald-700' : 'font-semibold text-red-700'}>
                          {u.isActive ? 'Aktif' : 'Dinonaktifkan'}
                        </p>
                        <p className="text-slate-500">
                          {u.mustChangePassword ? 'Wajib ubah sandi awal' : 'Sandi pribadi aktif'}
                        </p>
                      </td>
                      <td className="py-3 px-3 align-top text-right tabular-nums text-slate-700 font-medium">
                        {u.moduleCount ?? 0}
                      </td>
                      <td className="py-3 pl-3 align-top text-right">
                        {u.role === 'admin' ? (
                          <span className="text-xs text-slate-400">Akun Permanen</span>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(u)}
                              title={u.isActive ? 'Nonaktifkan akun guru' : 'Aktifkan kembali'}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                                u.isActive
                                  ? 'border-amber-300 text-amber-800 hover:bg-amber-50'
                                  : 'border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                              <span>{u.isActive ? 'Nonaktifkan' : 'Aktifkan'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResetTarget(u);
                                setResetNewPass('');
                              }}
                              title="Reset sandi guru"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>Reset</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(u)}
                              title="Hapus permanen akun guru"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-red-200 text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Centralized Modules Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-teal-700" />
          <h2 className="font-serif-title text-lg font-bold text-slate-900">
            Arsip Modul Ajar Terpusat (Semua Guru)
          </h2>
        </div>
        {modules.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Belum ada Modul Ajar yang disimpan ke arsip pusat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-3">Materi / Judul Modul</th>
                  <th className="py-2.5 px-3">Jenjang & Mapel</th>
                  <th className="py-2.5 px-3">Semester & Pertemuan</th>
                  <th className="py-2.5 px-3">Penyusun</th>
                  <th className="py-2.5 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {modules.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-3 align-top font-medium text-slate-900">{m.title}</td>
                    <td className="py-3 px-3 align-top text-xs text-slate-600">
                      {m.jenjang} · {m.kelas} · {m.mapel}
                    </td>
                    <td className="py-3 px-3 align-top text-xs text-slate-600 tabular-nums">
                      Semester {m.semester} · {m.pertemuanCount}x Pertemuan
                    </td>
                    <td className="py-3 px-3 align-top text-xs text-slate-600">
                      {m.teacherName} ({m.authorName || m.authorEmail})
                    </td>
                    <td className="py-3 pl-3 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onOpenModule(m)}
                        className="px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors cursor-pointer"
                      >
                        Buka Modul
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <h3 className="font-serif-title text-lg font-bold text-slate-900 mb-1">
              Reset Kata Sandi Guru
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Masukkan kata sandi sementara baru untuk <span className="font-semibold">{resetTarget.name}</span>. Guru wajib mengganti sandi ini saat login kembali.
            </p>
            <form onSubmit={handleConfirmResetPassword} className="space-y-4">
              <input
                type="text"
                required
                minLength={6}
                value={resetNewPass}
                onChange={(e) => setResetNewPass(e.target.value)}
                placeholder="Sandi sementara baru (min. 6 karakter)"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white rounded-lg cursor-pointer"
                >
                  Simpan Sandi Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <h3 className="font-serif-title text-lg font-bold text-slate-900 mb-1">
              Hapus Akun Guru Permanen?
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              Anda yakin ingin menghapus akun <span className="font-semibold text-slate-900">{deleteTarget.name}</span> ({deleteTarget.email})? Akun ini tidak dapat digunakan lagi dan modul miliknya akan ikut terhapus.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteUser}
                className="px-4 py-2 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
