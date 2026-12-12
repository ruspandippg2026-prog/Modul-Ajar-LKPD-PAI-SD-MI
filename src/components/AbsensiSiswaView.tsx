import React, { useEffect, useState } from 'react';
import {
  CheckCheck,
  CloudUpload,
  FileSpreadsheet,
  Printer,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { syncModulePertemuanConsistency } from '../data/paiCurriculum';
import type {
  AttendanceStatus,
  ClassAttendanceState,
  GeneratedModuleContent,
  ModuleFormInput,
  StudentRosterItem,
} from '../types/module';
import { exportAttendanceToWord } from '../utils/exportExtraWord';
import { PengesahanSignaturesBlock } from './PengesahanSignaturesBlock';

interface AbsensiSiswaViewProps {
  authToken: string;
  input: ModuleFormInput;
  content: GeneratedModuleContent;
  onNotify: (msg: string) => void;
}

const STATUS_BADGE: Record<AttendanceStatus, { label: string; activeClass: string }> = {
  H: { label: 'Hadir', activeClass: 'bg-emerald-600 text-white border-emerald-700' },
  S: { label: 'Sakit', activeClass: 'bg-amber-500 text-slate-950 border-amber-600' },
  I: { label: 'Izin', activeClass: 'bg-blue-600 text-white border-blue-700' },
  A: { label: 'Alpa', activeClass: 'bg-red-600 text-white border-red-700' },
};

export const AbsensiSiswaView: React.FC<AbsensiSiswaViewProps> = ({
  authToken,
  input: rawInput,
  content: rawContent,
  onNotify,
}) => {
  const { input, content } = syncModulePertemuanConsistency(rawInput, rawContent);
  const [attendance, setAttendance] = useState<ClassAttendanceState>({
    kelas: input.kelas,
    semester: input.semester,
    mapel: input.mapel,
    tahunPelajaran: input.tahunPelajaran,
    students: [],
    records: {},
    pertemuanMeta: {},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeMeeting, setActiveMeeting] = useState(1);

  // Add student inputs
  const [newNama, setNewNama] = useState('');
  const [newNis, setNewNis] = useState('');
  const [newJk, setNewJk] = useState<'L' | 'P'>('L');

  // Bulk import modal state
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const meetings = Array.from({ length: input.pertemuanCount }, (_, i) => i + 1);
  const semesterLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';

  useEffect(() => {
    if (activeMeeting > input.pertemuanCount) {
      setActiveMeeting(1);
    }
  }, [input.pertemuanCount, activeMeeting]);

  useEffect(() => {
    let active = true;
    const loadAttendance = async () => {
      setLoading(true);
      try {
        const qs = new URLSearchParams({
          kelas: input.kelas,
          semester: input.semester,
          mapel: input.mapel,
          tahunPelajaran: input.tahunPelajaran,
        });
        const res = await fetch(`/api/attendance?${qs.toString()}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const data = await res.json();
        if (active && res.ok && data.attendance) {
          setAttendance(data.attendance);
        }
      } catch {
        // ignore load error
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAttendance();
    return () => {
      active = false;
    };
  }, [authToken, input.kelas, input.semester, input.mapel, input.tahunPelajaran]);

  const persistAttendance = async (nextState: ClassAttendanceState, silent = false) => {
    setSaving(true);
    try {
      const res = await fetch('/api/attendance', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ attendance: nextState }),
      });
      const data = await res.json();
      if (res.ok && data.attendance) {
        setAttendance(data.attendance);
        if (!silent) {
          onNotify('Data absensi siswa berhasil disimpan terpusat ke server.');
        }
      } else if (!silent) {
        onNotify(data.error || 'Gagal menyimpan data absensi.');
      }
    } catch {
      if (!silent) onNotify('Terjadi kesalahan jaringan saat menyimpan absensi.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNama.trim()) return;
    const student: StudentRosterItem = {
      id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      nis: newNis.trim(),
      nama: newNama.trim(),
      jenisKelamin: newJk,
    };
    const nextState: ClassAttendanceState = {
      ...attendance,
      students: [...attendance.students, student],
      records: {
        ...attendance.records,
        [`${activeMeeting}:${student.id}`]: 'H',
      },
    };
    setAttendance(nextState);
    setNewNama('');
    setNewNis('');
    persistAttendance(nextState, true);
  };

  const handleBulkImport = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const added: StudentRosterItem[] = lines.map((line, idx) => {
      const parts = line.split(/[,\t|;]+/).map((p) => p.trim());
      const nama = parts[0];
      const nis = parts[1] || '';
      const jkRaw = (parts[2] || '').toUpperCase();
      const jenisKelamin: 'L' | 'P' = jkRaw === 'P' ? 'P' : 'L';
      return {
        id: `st_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        nis,
        nama,
        jenisKelamin,
      };
    });

    const nextRecords = { ...attendance.records };
    added.forEach((st) => {
      meetings.forEach((m) => {
        nextRecords[`${m}:${st.id}`] = 'H';
      });
    });

    const nextState: ClassAttendanceState = {
      ...attendance,
      students: [...attendance.students, ...added],
      records: nextRecords,
    };
    setAttendance(nextState);
    setBulkText('');
    setBulkOpen(false);
    persistAttendance(nextState);
  };

  const handleSetStatus = (studentId: string, status: AttendanceStatus) => {
    setAttendance((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [`${activeMeeting}:${studentId}`]: status,
      },
    }));
  };

  const handleMarkAllPresent = () => {
    setAttendance((prev) => {
      const nextRecords = { ...prev.records };
      prev.students.forEach((st) => {
        nextRecords[`${activeMeeting}:${st.id}`] = 'H';
      });
      return { ...prev, records: nextRecords };
    });
    onNotify(`Seluruh siswa pada Pertemuan ke-${activeMeeting} ditandai Hadir.`);
  };

  const handleDeleteStudent = (studentId: string) => {
    const nextState: ClassAttendanceState = {
      ...attendance,
      students: attendance.students.filter((s) => s.id !== studentId),
    };
    setAttendance(nextState);
    persistAttendance(nextState, true);
  };

  const activeMeetingDetail = content.pengalamanBelajar.pertemuanList.find(
    (p) => p.pertemuanKe === activeMeeting,
  );
  const currentMeta = attendance.pertemuanMeta[String(activeMeeting)] || {
    tanggal: new Date().toISOString().slice(0, 10),
    materiPokok: activeMeetingDetail?.judulPertemuan || input.materiPokok,
    catatan: '',
  };

  const updateMeetingMeta = (patch: Partial<{ tanggal: string; materiPokok: string; catatan: string }>) => {
    setAttendance((prev) => ({
      ...prev,
      pertemuanMeta: {
        ...prev.pertemuanMeta,
        [String(activeMeeting)]: {
          ...currentMeta,
          ...patch,
        },
      },
    }));
  };

  // Summary counts for active meeting
  const counts = attendance.students.reduce(
    (acc, st) => {
      const stStatus = attendance.records[`${activeMeeting}:${st.id}`];
      if (stStatus) acc[stStatus] += 1;
      return acc;
    },
    { H: 0, S: 0, I: 0, A: 0 } as Record<AttendanceStatus, number>,
  );

  return (
    <div className="space-y-6 modul-doc-sheet">
      {/* Banner Header */}
      <div className="border-b border-emerald-200 pb-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 rounded-2xl border border-emerald-200/80">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif-title font-bold text-slate-900 text-lg sm:text-xl">
              Absensi &amp; Rekapitulasi Kehadiran Siswa
            </h2>
            <p className="text-xs text-emerald-900 font-medium mt-0.5">
              {input.schoolName} &bull; {input.kelas} ({semesterLabel}) &bull; {input.mapel}
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Materi Aktif: <span className="font-semibold text-slate-800">{input.materiPokok}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            disabled={saving}
            onClick={() => persistAttendance(attendance)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow cursor-pointer disabled:opacity-60"
          >
            <CloudUpload className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Presensi Online'}</span>
          </button>
          <button
            type="button"
            onClick={() => exportAttendanceToWord(input, attendance)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Word (.doc)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </div>

      {/* Pertemuan Selector synced with 1x / 2x / 3x setting */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          {meetings.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setActiveMeeting(m)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                activeMeeting === m
                  ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Pertemuan Ke-{m}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs tabular-nums">
          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
            Hadir: {counts.H}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
            Sakit: {counts.S}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 font-bold">
            Izin: {counts.I}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-900 font-bold">
            Alpa: {counts.A}
          </span>
        </div>
      </div>

      {/* Meeting Metadata linked to Active Materi */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
        {activeMeetingDetail && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-emerald-950">
            <p className="text-[11px] font-medium">
              <span className="font-bold">Fokus Modul Ajar Pertemuan Ke-{activeMeeting}:</span>{' '}
              {activeMeetingDetail.judulPertemuan} ({activeMeetingDetail.alokasiWaktu})
            </p>
            {currentMeta.materiPokok !== activeMeetingDetail.judulPertemuan && (
              <button
                type="button"
                onClick={() => updateMeetingMeta({ materiPokok: activeMeetingDetail.judulPertemuan })}
                className="no-print px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold transition cursor-pointer shrink-0"
              >
                Sesuaikan ke Modul
              </button>
            )}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Tanggal Pertemuan Ke-{activeMeeting}</label>
            <input
              type="date"
              value={currentMeta.tanggal}
              onChange={(e) => updateMeetingMeta({ tanggal: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Submateri / Fokus Pertemuan</label>
            <input
              type="text"
              value={currentMeta.materiPokok}
              onChange={(e) => updateMeetingMeta({ materiPokok: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Catatan Pembelajaran</label>
            <input
              type="text"
              value={currentMeta.catatan}
              onChange={(e) => updateMeetingMeta({ catatan: e.target.value })}
              placeholder="Misal: Praktik hafalan berjalan tertib"
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>
        </div>
      </div>

      {/* Add Student / Bulk Import */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-xs sm:text-sm text-slate-900">
            Kelola Daftar Siswa ({input.kelas})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBulkOpen((prev) => !prev)}
              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 rounded-xl text-xs font-bold cursor-pointer"
            >
              {bulkOpen ? 'Tutup Import Massal' : '+ Import Banyak Nama Siswa'}
            </button>
            {attendance.students.length > 0 && (
              <button
                type="button"
                onClick={handleMarkAllPresent}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Tandai Semua Hadir (P.{activeMeeting})</span>
              </button>
            )}
          </div>
        </div>

        {bulkOpen && (
          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2 text-xs">
            <p className="text-amber-950 font-semibold">
              Tempel daftar nama siswa (satu siswa per baris, opsional format: <code>Nama, NIS, L/P</code>):
            </p>
            <textarea
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'Ahmad Fauzan, 1001, L\nSiti Aisyah, 1002, P\nMuhammad Rizki, 1003, L'}
              className="w-full p-2.5 border border-amber-300 rounded-xl bg-white"
            />
            <button
              type="button"
              onClick={handleBulkImport}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold cursor-pointer"
            >
              Masukkan Daftar Siswa
            </button>
          </div>
        )}

        <form onSubmit={handleAddStudent} className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
          <input
            type="text"
            required
            value={newNama}
            onChange={(e) => setNewNama(e.target.value)}
            placeholder="Nama Lengkap Siswa"
            className="sm:col-span-5 p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          <input
            type="text"
            value={newNis}
            onChange={(e) => setNewNis(e.target.value)}
            placeholder="NIS / NISN (Opsional)"
            className="sm:col-span-3 p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          <select
            value={newJk}
            onChange={(e) => setNewJk(e.target.value === 'P' ? 'P' : 'L')}
            className="sm:col-span-2 p-2.5 border border-slate-300 rounded-xl bg-white"
          >
            <option value="L">Laki-laki (L)</option>
            <option value="P">Perempuan (P)</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 p-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah</span>
          </button>
        </form>
      </div>

      {/* Attendance Table */}
      <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-emerald-900 text-white">
              <th className="p-2.5 w-[40px] border-r border-emerald-800">No</th>
              <th className="p-2.5 w-[100px] border-r border-emerald-800 text-left">NIS</th>
              <th className="p-2.5 border-r border-emerald-800 text-left">Nama Lengkap Siswa</th>
              <th className="p-2.5 w-[44px] border-r border-emerald-800">L/P</th>
              <th className="p-2.5 w-[210px] border-r border-emerald-800">
                Status Pertemuan {activeMeeting}
              </th>
              <th className="p-2.5 w-[120px] border-r border-emerald-800">Rekap (H/S/I/A)</th>
              <th className="p-2.5 w-[55px] no-print">Hapus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500">
                  Memuat data daftar hadir kelas...
                </td>
              </tr>
            ) : attendance.students.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500">
                  Belum ada daftar siswa di {input.kelas}. Tambahkan siswa di atas atau gunakan Import Massal.
                </td>
              </tr>
            ) : (
              attendance.students.map((st, idx) => {
                const currentStatus = attendance.records[`${activeMeeting}:${st.id}`];
                let h = 0;
                let s = 0;
                let iCount = 0;
                let a = 0;
                meetings.forEach((m) => {
                  const v = attendance.records[`${m}:${st.id}`];
                  if (v === 'H') h += 1;
                  else if (v === 'S') s += 1;
                  else if (v === 'I') iCount += 1;
                  else if (v === 'A') a += 1;
                });

                return (
                  <tr key={st.id} className="hover:bg-slate-50">
                    <td className="p-2.5 text-center font-bold tabular-nums border-r border-slate-200">
                      {idx + 1}
                    </td>
                    <td className="p-2.5 border-r border-slate-200 tabular-nums text-slate-600">
                      {st.nis || '-'}
                    </td>
                    <td className="p-2.5 border-r border-slate-200 font-semibold text-slate-900">
                      {st.nama}
                    </td>
                    <td className="p-2.5 text-center border-r border-slate-200">{st.jenisKelamin}</td>
                    <td className="p-2 border-r border-slate-200">
                      <div className="flex items-center justify-center gap-1">
                        {(['H', 'S', 'I', 'A'] as AttendanceStatus[]).map((code) => {
                          const isSelected = currentStatus === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              onClick={() => handleSetStatus(st.id, code)}
                              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                                isSelected
                                  ? STATUS_BADGE[code].activeClass
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {code}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="p-2.5 text-center border-r border-slate-200 tabular-nums font-medium text-slate-700">
                      {h}/{s}/{iCount}/{a}
                    </td>
                    <td className="p-2 text-center no-print">
                      <button
                        type="button"
                        onClick={() => handleDeleteStudent(st.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        title="Hapus siswa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pengesahan Rekap Daftar Hadir Siswa */}
      <PengesahanSignaturesBlock
        input={input}
        subtitle="Pengesahan Rekap Daftar Hadir Siswa"
      />
    </div>
  );
};
