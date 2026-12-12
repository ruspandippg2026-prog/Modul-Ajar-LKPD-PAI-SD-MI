import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  KeyRound,
  ListChecks,
  Loader2,
  Printer,
  Sparkles,
} from 'lucide-react';
import type { BankSoalData, GeneratedModuleContent, ModuleFormInput } from '../types/module';
import { exportBankSoalToWord } from '../utils/exportExtraWord';
import { PengesahanSignaturesBlock } from './PengesahanSignaturesBlock';

interface BankSoalViewProps {
  authToken: string;
  input: ModuleFormInput;
  content: GeneratedModuleContent;
  onUpdateBankSoal: (bank: BankSoalData) => void;
  onNotify: (msg: string) => void;
}

type BankSubTab = 'kisi' | 'naskah' | 'kunci';

export const BankSoalView: React.FC<BankSoalViewProps> = ({
  authToken,
  input,
  content,
  onUpdateBankSoal,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<BankSubTab>('kisi');
  const [generating, setGenerating] = useState(false);

  const bank = content.bankSoal50;
  const isSyncedWithTopic = Boolean(bank && bank.materiPokok === input.materiPokok);
  const semesterLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';

  const handleGenerateBankSoal = async () => {
    setGenerating(true);
    try {
      const lightweightInput: ModuleFormInput = {
        ...input,
        teacherSignature: '',
        headmasterSignature: '',
        schoolStamp: '',
      };
      const res = await fetch('/api/generate-bank-soal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ input: lightweightInput, content }),
      });
      const rawText = await res.text();
      let data: { bankSoal50?: BankSoalData; error?: string } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as { bankSoal50?: BankSoalData; error?: string }) : {};
      } catch {
        data = {};
      }
      if (!res.ok || !data.bankSoal50) {
        onNotify(data.error || 'Gagal menyusun Kisi-Kisi & 50 Soal + 5 Esai.');
        return;
      }
      onUpdateBankSoal(data.bankSoal50);
      onNotify(
        `Berhasil menyusun Kisi-Kisi, ${data.bankSoal50.soalPilihanGanda.length} Soal PG, dan ${data.bankSoal50.soalEsai.length} Soal Esai untuk materi "${input.materiPokok}".`,
      );
    } catch {
      onNotify('Terjadi gangguan jaringan saat menyusun bank soal.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6 modul-doc-sheet">
      {/* Header Banner */}
      <div className="border-b border-emerald-200 pb-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-emerald-50 to-amber-50/60 p-5 rounded-2xl border border-emerald-200/80">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shadow shrink-0">
            <ListChecks className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif-title font-bold text-slate-900 text-lg sm:text-xl">
              Kisi-Kisi &amp; Bank Soal Otomatis (50 PG + 5 Esai)
            </h2>
            <p className="text-xs text-emerald-900 font-medium mt-0.5">
              Terhubung Langsung dengan Materi: <span className="font-bold">{input.materiPokok}</span>
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {input.schoolName} &bull; {input.mapel} &bull; {input.kelas} ({semesterLabel})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateBankSoal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl text-xs font-bold shadow cursor-pointer disabled:opacity-60"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
            <span>
              {generating
                ? 'Menyusun 50 PG & 5 Esai...'
                : bank
                  ? 'Susun Ulang 50 Soal & 5 Esai'
                  : 'Susun Otomatis 50 PG + 5 Esai'}
            </span>
          </button>

          {bank && (
            <>
              <button
                type="button"
                onClick={() => exportBankSoalToWord(input, bank)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer"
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
            </>
          )}
        </div>
      </div>

      {/* Warning if topic changed since last generation */}
      {bank && !isSyncedWithTopic && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-3 no-print">
          <span>
            Materi aktif saat ini (<span className="font-bold">{input.materiPokok}</span>) berbeda dengan naskah soal yang sebelumnya disusun (<span className="font-semibold">{bank.materiPokok}</span>). Klik tombol di kanan untuk menyinkronkan 50 soal &amp; 5 esai ke materi terbaru.
          </span>
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateBankSoal}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl cursor-pointer"
          >
            Sinkronkan ke Materi Baru
          </button>
        </div>
      )}

      {!bank ? (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <ListChecks className="w-10 h-10 text-emerald-700 mx-auto" />
          <div className="max-w-xl mx-auto space-y-1.5">
            <h3 className="font-serif-title font-bold text-slate-900 text-lg">
              Naskah Kisi-Kisi + 50 Pilihan Ganda &amp; 5 Esai Siap Disusun
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Sistem akan menyusun otomatis 20 baris Kisi-Kisi Soal, 50 soal Pilihan Ganda (A–D) lengkap dengan kunci jawaban &amp; pembahasan, serta 5 soal Esai beserta pedoman penskoran yang terhubung langsung dengan materi <span className="font-bold text-slate-900">{input.materiPokok}</span>.
            </p>
          </div>
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateBankSoal}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl text-sm font-bold shadow-lg cursor-pointer disabled:opacity-60"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
            <span>{generating ? 'Sedang Menyusun 50 PG + 5 Esai...' : 'Buat Otomatis Kisi-Kisi + 50 PG & 5 Esai'}</span>
          </button>
        </div>
      ) : (
        <>
          {/* Sub-navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 no-print">
            <button
              type="button"
              onClick={() => setSubTab('kisi')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                subTab === 'kisi'
                  ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Kisi-Kisi Soal ({bank.kisiKisi.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('naskah')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                subTab === 'naskah'
                  ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <ListChecks className="w-4 h-4" />
              <span>Naskah Soal ({bank.soalPilihanGanda.length} PG + {bank.soalEsai.length} Esai)</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('kunci')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                subTab === 'kunci'
                  ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>Kunci Jawaban &amp; Pedoman Skor</span>
            </button>
          </div>

          {/* Tab 1: Kisi-Kisi Soal */}
          {subTab === 'kisi' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Kisi-kisi berikut memetakan seluruh Tujuan Pembelajaran materi <strong>{bank.materiPokok}</strong> ke dalam {bank.soalPilihanGanda.length} soal Pilihan Ganda dan {bank.soalEsai.length} soal Esai.
                </span>
              </div>

              <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
                <table className="w-full table-fixed text-xs border-collapse">
                  <thead>
                    <tr className="bg-emerald-900 text-white">
                      <th className="p-2.5 w-[36px] border-r border-emerald-800">No</th>
                      <th className="p-2.5 w-[24%] border-r border-emerald-800">Tujuan Pembelajaran</th>
                      <th className="p-2.5 w-[16%] border-r border-emerald-800">Submateri</th>
                      <th className="p-2.5 border-r border-emerald-800">Indikator Soal</th>
                      <th className="p-2.5 w-[10%] border-r border-emerald-800">Level</th>
                      <th className="p-2.5 w-[16%]">Bentuk &amp; No. Soal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {bank.kisiKisi.map((k) => (
                      <tr key={k.no}>
                        <td className="p-2.5 text-center font-bold tabular-nums border-r border-slate-200">{k.no}</td>
                        <td className="p-2.5 border-r border-slate-200 doc-right-align">{k.tujuanPembelajaran}</td>
                        <td className="p-2.5 border-r border-slate-200 font-medium text-slate-900">{k.materiPokok}</td>
                        <td className="p-2.5 border-r border-slate-200 doc-right-align">{k.indikatorSoal}</td>
                        <td className="p-2.5 text-center border-r border-slate-200 font-semibold">{k.levelKognitif}</td>
                        <td className="p-2.5 font-medium text-emerald-900">
                          {k.bentukSoal} ({k.nomorSoal})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PengesahanSignaturesBlock
                input={input}
                subtitle="Pengesahan Kisi-Kisi Penyusunan Soal Evaluasi"
              />
            </div>
          )}

          {/* Tab 2: Naskah Soal (50 PG + 5 Esai) */}
          {subTab === 'naskah' && (
            <div className="space-y-6">
              <div className="border-b-2 border-slate-800 pb-4 text-center space-y-1">
                <h3 className="font-serif-title font-bold text-lg text-slate-900 uppercase">{bank.judulUjian}</h3>
                <p className="text-xs font-semibold text-slate-700">
                  {input.schoolName} &bull; {input.mapel} &bull; {input.kelas} &bull; {semesterLabel}
                </p>
                <p className="text-[11px] text-slate-600">Tahun Ajaran {input.tahunPelajaran}</p>
              </div>

              <div className="space-y-4">
                <h4 className="font-bold text-sm text-emerald-950 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl">
                  A. Soal Pilihan Ganda (Nomor 1 – {bank.soalPilihanGanda.length})
                </h4>
                <div className="space-y-4 text-xs sm:text-sm">
                  {bank.soalPilihanGanda.map((q) => (
                    <div key={q.nomor} className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5 avoid-break">
                      <p className="font-semibold text-slate-900 doc-right-align">
                        <span className="tabular-nums">{q.nomor}. </span>
                        {q.pertanyaan}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-5 text-xs text-slate-700">
                        {q.pilihan.map((opt, idx) => (
                          <p key={idx}>{opt}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h4 className="font-bold text-sm text-amber-950 bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl">
                  B. Soal Esai / Uraian (Nomor 1 – {bank.soalEsai.length})
                </h4>
                <div className="space-y-3 text-xs sm:text-sm">
                  {bank.soalEsai.map((e) => (
                    <div key={e.nomor} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 avoid-break">
                      <p className="font-semibold text-slate-900 doc-right-align">
                        <span className="tabular-nums">{e.nomor}. </span>
                        {e.pertanyaan} <span className="text-xs text-slate-500">(Skor Maks: {e.skorMaks})</span>
                      </p>
                      <div className="border-b border-dashed border-slate-300 h-6" />
                      <div className="border-b border-dashed border-slate-300 h-6" />
                    </div>
                  ))}
                </div>
              </div>
              <PengesahanSignaturesBlock
                input={input}
                subtitle="Pengesahan Naskah Soal Evaluasi"
              />
            </div>
          )}

          {/* Tab 3: Kunci Jawaban & Pedoman Penskoran */}
          {subTab === 'kunci' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-slate-900">
                  A. Kunci Jawaban &amp; Pembahasan Pilihan Ganda (1 – {bank.soalPilihanGanda.length})
                </h4>
                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
                  <table className="w-full table-fixed text-xs border-collapse">
                    <thead>
                      <tr className="bg-emerald-900 text-white">
                        <th className="p-2 w-[45px] border-r border-emerald-800">No</th>
                        <th className="p-2 w-[65px] border-r border-emerald-800">Kunci</th>
                        <th className="p-2">Pembahasan Singkat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {bank.soalPilihanGanda.map((q) => (
                        <tr key={q.nomor}>
                          <td className="p-2 text-center font-bold tabular-nums border-r border-slate-200">{q.nomor}</td>
                          <td className="p-2 text-center font-extrabold text-emerald-800 border-r border-slate-200">
                            {q.kunciJawaban}
                          </td>
                          <td className="p-2 doc-right-align text-slate-700">{q.pembahasan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-sm text-slate-900">
                  B. Pedoman Jawaban &amp; Penskoran Soal Esai (1 – {bank.soalEsai.length})
                </h4>
                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
                  <table className="w-full table-fixed text-xs border-collapse">
                    <thead>
                      <tr className="bg-amber-600 text-white">
                        <th className="p-2 w-[45px] border-r border-amber-500">No</th>
                        <th className="p-2 border-r border-amber-500">Pertanyaan &amp; Kunci Jawaban Ideal</th>
                        <th className="p-2 w-[80px]">Skor Maks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {bank.soalEsai.map((e) => (
                        <tr key={e.nomor}>
                          <td className="p-2 text-center font-bold tabular-nums border-r border-slate-200">{e.nomor}</td>
                          <td className="p-2 border-r border-slate-200 doc-right-align space-y-1">
                            <p className="font-semibold text-slate-900">{e.pertanyaan}</p>
                            <p className="text-emerald-900">
                              <span className="font-bold">Pedoman: </span>
                              {e.pedomanJawaban}
                            </p>
                          </td>
                          <td className="p-2 text-center font-bold tabular-nums">{e.skorMaks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs sm:text-sm text-amber-950">
                <span className="font-bold">Rumus Nilai Akhir: </span>
                {bank.rumusNilaiAkhir}
              </div>

              <PengesahanSignaturesBlock
                input={input}
                subtitle="Pengesahan Kunci Jawaban &amp; Pedoman Penskoran"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
