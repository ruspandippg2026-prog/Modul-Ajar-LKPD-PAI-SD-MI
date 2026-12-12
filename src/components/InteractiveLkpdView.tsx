import React, { useEffect, useState } from 'react';
import { Check, ClipboardEdit, Copy, Printer } from 'lucide-react';
import { getSubjectProfile, syncModulePertemuanConsistency } from '../data/paiCurriculum';
import type { GeneratedModuleContent, ModuleFormInput } from '../types/module';

interface InteractiveLkpdViewProps {
  input: ModuleFormInput;
  content: GeneratedModuleContent;
}

export const InteractiveLkpdView: React.FC<InteractiveLkpdViewProps> = ({
  input: rawInput,
  content: rawContent,
}) => {
  const { input, content } = syncModulePertemuanConsistency(rawInput, rawContent);
  const [namaSiswa, setNamaSiswa] = useState('');
  const [kelasSiswa, setKelasSiswa] = useState(input.kelas);
  const [kelompok, setKelompok] = useState('');
  const [selectedPertemuan, setSelectedPertemuan] = useState<'all' | number>('all');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [refleksiSiswa, setRefleksiSiswa] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const subjectProfile = getSubjectProfile(input.mapel);
  const tugasList = content.lampiran8Lkpd.tugasPerPertemuan;
  const visibleTugas =
    selectedPertemuan === 'all'
      ? tugasList
      : tugasList.filter((t) => t.nomor === selectedPertemuan);

  useEffect(() => {
    setKelasSiswa(input.kelas);
  }, [input.kelas]);

  useEffect(() => {
    setAnswers({});
    setRefleksiSiswa('');
    setSubmitted(false);
    setSelectedPertemuan('all');
  }, [input.mapel, input.materiPokok, input.pertemuanCount]);

  useEffect(() => {
    if (selectedPertemuan !== 'all' && selectedPertemuan > input.pertemuanCount) {
      setSelectedPertemuan('all');
    }
  }, [input.pertemuanCount, selectedPertemuan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleCopyResult = async () => {
    const lines = [
      `HASIL LKPD INTERAKTIF - ${input.mapel}`,
      `Jenjang: ${input.jenjang} | Kelas: ${kelasSiswa} | Semester ${input.semester} | ${input.pertemuanCount}x Pertemuan`,
      `Materi: ${input.materiPokok}`,
      `Nama Murid: ${namaSiswa || '-'} | Kelompok: ${kelompok || '-'}`,
      '',
      ...tugasList.flatMap((t) => [
        `Aktivitas ${t.nomor}: ${t.judulAktivitas}`,
        ...t.daftarSoal.map((soal, idx) => {
          const key = `${t.nomor}-${idx}`;
          return `  ${idx + 1}. ${soal}\n     Jawaban: ${answers[key] || '-'}`;
        }),
        '',
      ]),
      `Refleksi Pribadi: ${refleksiSiswa || '-'}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-amber-300 pb-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-amber-50 to-orange-50 p-5 rounded-2xl border border-amber-200">
        <div>
          <h2 className="font-serif-title text-base sm:text-lg font-bold text-amber-950 flex items-center gap-2.5">
            <ClipboardEdit className="w-5 h-5 text-amber-600" />
            <span>LEMBAR KERJA MURID (LKPD) INTERAKTIF</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Isi lembar kerja berikut sesuai hasil diskusi kelompok atau kerja mandiri ({input.jenjang} · {input.kelas} · Semester {input.semester} · {input.pertemuanCount}x Pertemuan).
          </p>
        </div>
        <span className="text-xs bg-amber-500 text-slate-950 font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow">
          Formulir Digital
        </span>
      </div>

      {tugasList.length > 1 && (
        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedPertemuan('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              selectedPertemuan === 'all'
                ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Semua ({tugasList.length} Pertemuan)
          </button>
          {tugasList.map((t) => (
            <button
              key={t.nomor}
              type="button"
              onClick={() => setSelectedPertemuan(t.nomor)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedPertemuan === t.nomor
                  ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Pertemuan Ke-{t.nomor}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-xs sm:text-sm">
        {/* Identitas Murid */}
        <div className="bg-gradient-to-br from-amber-50/70 to-orange-50/40 p-5 sm:p-6 rounded-2xl border border-amber-200 grid grid-cols-1 sm:grid-cols-3 gap-4 shadow-sm">
          <div>
            <label className="block font-bold text-slate-800 mb-1.5">Nama Lengkap Murid</label>
            <input
              type="text"
              required
              value={namaSiswa}
              onChange={(e) => setNamaSiswa(e.target.value)}
              placeholder="Masukkan nama Anda..."
              className="w-full p-2.5 bg-white border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-800 mb-1.5">Kelas</label>
            <input
              type="text"
              required
              value={kelasSiswa}
              onChange={(e) => setKelasSiswa(e.target.value)}
              className="w-full p-2.5 bg-white border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-800 mb-1.5">Nama Kelompok</label>
            <input
              type="text"
              value={kelompok}
              onChange={(e) => setKelompok(e.target.value)}
              placeholder={subjectProfile.lkpdGroupPlaceholder}
              className="w-full p-2.5 bg-white border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Tugas per Pertemuan */}
        {visibleTugas.map((tugas) => {
          const matchedMeeting = content.pengalamanBelajar.pertemuanList.find(
            (p) => p.pertemuanKe === tugas.nomor,
          );
          return (
            <div
              key={tugas.nomor}
              className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
            >
              <div className="border-b border-slate-200 pb-2.5">
                <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base">
                  Aktivitas {tugas.nomor}: {tugas.judulAktivitas}
                </h3>
                {matchedMeeting && (
                  <p className="text-[11px] font-semibold text-emerald-800 mt-0.5">
                    Fokus Modul Pertemuan Ke-{matchedMeeting.pertemuanKe}: {matchedMeeting.judulPertemuan}
                  </p>
                )}
                <p className="text-xs text-slate-600 mt-1">{tugas.instruksi}</p>
              </div>
              <div className="space-y-4">
                {tugas.daftarSoal.map((soal, idx) => {
                  const key = `${tugas.nomor}-${idx}`;
                  return (
                    <div key={key} className="space-y-1.5">
                      <label className="block font-semibold text-slate-800 text-xs sm:text-sm">
                        {idx + 1}. {soal}
                      </label>
                      <textarea
                        rows={2}
                        value={answers[key] || ''}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [key]: e.target.value }))}
                        placeholder="Tuliskan jawabanmu di sini..."
                        className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs sm:text-sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Refleksi Murid */}
        <div className="bg-emerald-50/60 p-5 sm:p-6 rounded-2xl border border-emerald-200 space-y-2.5">
          <label className="block font-bold text-emerald-950 text-xs sm:text-sm">
            Refleksi & Komitmen Kebaikan Pribadi Murid
          </label>
          <textarea
            rows={3}
            value={refleksiSiswa}
            onChange={(e) => setRefleksiSiswa(e.target.value)}
            placeholder="Tuliskan hal baik yang paling kamu syukuri dan akan kamu praktikkan di rumah maupun sekolah..."
            className="w-full p-3 bg-white border border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl shadow-md transition text-xs sm:text-sm cursor-pointer"
          >
            Simpan Jawaban LKPD
          </button>
          <button
            type="button"
            onClick={handleCopyResult}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl shadow-md transition text-xs sm:text-sm cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Hasil LKPD Tersalin' : 'Salin Hasil Jawaban'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md transition text-xs sm:text-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Jawaban</span>
          </button>
        </div>

        {submitted && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-medium">
            Alhamdulillah! Jawaban LKPD atas nama <span className="font-bold">{namaSiswa || 'Murid'}</span> siap disalin atau dicetak untuk diserahkan kepada guru.
          </div>
        )}
      </form>
    </div>
  );
};
