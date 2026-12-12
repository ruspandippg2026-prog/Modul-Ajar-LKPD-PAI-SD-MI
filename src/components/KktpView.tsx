import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Printer,
  RefreshCw,
  Target,
} from 'lucide-react';
import { buildAutoKktpFromModule } from '../data/paiCurriculum';
import type { GeneratedModuleContent, KktpData, ModuleFormInput } from '../types/module';
import { exportKktpToWord } from '../utils/exportExtraWord';
import { PengesahanSignaturesBlock } from './PengesahanSignaturesBlock';

interface KktpViewProps {
  authToken: string;
  input: ModuleFormInput;
  content: GeneratedModuleContent;
  onUpdateKktp: (nextKktp: KktpData) => void;
  onNotify: (msg: string) => void;
}

export const KktpView: React.FC<KktpViewProps> = ({
  authToken,
  input,
  content,
  onUpdateKktp,
  onNotify,
}) => {
  const [loadingAi, setLoadingAi] = useState(false);

  const kktpData = useMemo(() => buildAutoKktpFromModule(input, content), [input, content]);
  const semesterLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';

  const handleRegenerateKktpAI = async () => {
    setLoadingAi(true);
    try {
      const lightweightInput: ModuleFormInput = {
        ...input,
        teacherSignature: '',
        headmasterSignature: '',
        schoolStamp: '',
      };
      const res = await fetch('/api/generate-kktp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          input: lightweightInput,
          tujuanPembelajaran: content.desainPembelajaran.tujuanPembelajaran,
        }),
      });
      const rawText = await res.text();
      let data: { kktp?: KktpData; error?: string } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as { kktp?: KktpData; error?: string }) : {};
      } catch {
        data = {};
      }
      if (!res.ok || !data.kktp) {
        onNotify(data.error || 'Gagal menyusun ulang KKTP dengan AI. Silakan coba beberapa saat lagi.');
        return;
      }
      onUpdateKktp(data.kktp);
      onNotify(`KKTP otomatis berhasil disusun sesuai materi "${input.materiPokok}".`);
    } catch {
      onNotify('Terjadi gangguan koneksi saat menyusun KKTP. Silakan coba lagi.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6 modul-doc-sheet">
      {/* Header Banner */}
      <div className="border-b border-emerald-200 pb-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 rounded-2xl border border-emerald-200/80">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif-title font-bold text-slate-900 text-lg sm:text-xl">
              KKTP (Kriteria Ketercapaian Tujuan Pembelajaran)
            </h2>
            <p className="text-xs text-emerald-900 font-medium mt-0.5">
              Terhubung Otomatis dengan Materi: <span className="font-bold">{input.materiPokok}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            disabled={loadingAi}
            onClick={handleRegenerateKktpAI}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl text-xs font-bold shadow cursor-pointer disabled:opacity-60"
          >
            {loadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 text-amber-300" />}
            <span>{loadingAi ? 'Menyusun KKTP...' : 'Perbarui Rubrik KKTP (AI)'}</span>
          </button>
          <button
            type="button"
            onClick={() => exportKktpToWord(input, kktpData)}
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
        </div>
      </div>

      {/* Identitas KKTP */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
        <table className="w-full text-xs sm:text-sm text-left">
          <tbody>
            {[
              ['Satuan Pendidikan', input.schoolName],
              ['Mata Pelajaran', input.mapel],
              ['Kelas / Fase / Semester', `${input.kelas} / ${input.fase} / ${semesterLabel}`],
              ['Materi Pelajaran', input.materiPokok],
              ['Batas Ketuntasan Minimal', `Skor Minimal ${kktpData.kkmAtauBatasTuntas} (Kategori Cakap)`],
            ].map(([k, v], i) => (
              <tr key={k} className={`${i % 2 === 0 ? 'bg-slate-50' : 'bg-white'} border-b border-slate-200 last:border-b-0`}>
                <td className="px-4 py-2.5 font-semibold text-slate-600 w-1/3">{k}</td>
                <td className="px-4 py-2.5 font-bold text-slate-900">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 text-xs sm:text-sm text-slate-800 doc-right-align flex items-start gap-2.5">
        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <p>{kktpData.deskripsiKriteriaUmum}</p>
      </div>

      {/* Rubrik KKTP per Tujuan Pembelajaran */}
      <div className="space-y-3">
        <h3 className="font-serif-title font-bold text-slate-900 text-base">
          A. Rubrik Ketercapaian Per Tujuan Pembelajaran (Pendekatan Rubrik &amp; Deskripsi Kriteria)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm bg-white">
          <table className="w-full table-fixed text-xs border-collapse">
            <thead>
              <tr className="bg-emerald-900 text-white">
                <th className="p-2.5 w-[36px] border-r border-emerald-800">No</th>
                <th className="p-2.5 w-[24%] border-r border-emerald-800">Tujuan Pembelajaran &amp; Indikator</th>
                <th className="p-2.5 w-[18%] border-r border-emerald-800">Baru Berkembang (0–40%)</th>
                <th className="p-2.5 w-[18%] border-r border-emerald-800">Layak (41–74%)</th>
                <th className="p-2.5 w-[18%] border-r border-emerald-800">Cakap / Tuntas (75–85%)</th>
                <th className="p-2.5 w-[18%]">Mahir (86–100%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {kktpData.daftarKktp.map((row) => (
                <tr key={row.no}>
                  <td className="p-2.5 text-center font-bold tabular-nums border-r border-slate-200">{row.no}</td>
                  <td className="p-2.5 border-r border-slate-200 doc-right-align space-y-1">
                    <p className="font-bold text-slate-900">{row.tujuanPembelajaran}</p>
                    <p className="text-[11px] text-emerald-800">
                      <span className="font-semibold">Indikator: </span>
                      {row.indikatorKetercapaian}
                    </p>
                  </td>
                  <td className="p-2.5 border-r border-slate-200 doc-right-align text-slate-700">{row.baruBerkembang}</td>
                  <td className="p-2.5 border-r border-slate-200 doc-right-align text-slate-700">{row.layak}</td>
                  <td className="p-2.5 border-r border-slate-200 doc-right-align bg-emerald-50/40 text-slate-900 font-medium">
                    {row.cakap}
                  </td>
                  <td className="p-2.5 doc-right-align bg-teal-50/40 text-slate-900 font-medium">{row.mahir}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interval Nilai & Tindak Lanjut */}
      <div className="space-y-3">
        <h3 className="font-serif-title font-bold text-slate-900 text-base">
          B. Skala Interval Nilai &amp; Tindak Lanjut Pembelajaran
        </h3>
        <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm bg-white">
          <table className="w-full table-fixed text-xs border-collapse">
            <thead>
              <tr className="bg-teal-900 text-white">
                <th className="p-2.5 w-[14%] border-r border-teal-800">Interval</th>
                <th className="p-2.5 w-[22%] border-r border-teal-800">Predikat</th>
                <th className="p-2.5 w-[30%] border-r border-teal-800">Keterangan Ketercapaian</th>
                <th className="p-2.5 w-[34%]">Tindak Lanjut Guru</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {kktpData.intervalNilai.map((iv) => (
                <tr key={iv.rentang}>
                  <td className="p-2.5 text-center font-bold tabular-nums border-r border-slate-200">{iv.rentang}</td>
                  <td className="p-2.5 font-bold text-slate-900 border-r border-slate-200">{iv.predikat}</td>
                  <td className="p-2.5 border-r border-slate-200 doc-right-align">{iv.keterangan}</td>
                  <td className="p-2.5 doc-right-align">{iv.tindakLanjut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pengesahan Rekap Nilai KKTP */}
      <PengesahanSignaturesBlock
        input={input}
        subtitle="Pengesahan Rekap Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)"
      />
    </div>
  );
};
