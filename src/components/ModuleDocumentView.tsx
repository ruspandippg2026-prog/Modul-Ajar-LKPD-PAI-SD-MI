import React from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  FileDown,
  FileText,
  Laptop,
  LockOpen,
  MessageSquare,
  MonitorPlay,
  PenLine,
  UserCheck,
} from 'lucide-react';
import {
  getDimensiProfilLulusanDetail,
  getSubjectProfile,
  PROFIL_PANCASILA_OPTIONS,
  syncModulePertemuanConsistency,
} from '../data/paiCurriculum';
import type { GeneratedModuleContent, ModuleFormInput } from '../types/module';
import type { PrintPdfScope } from '../utils/printPdf';
import { PengesahanSignaturesBlock } from './PengesahanSignaturesBlock';

interface ModuleDocumentViewProps {
  input: ModuleFormInput;
  content: GeneratedModuleContent;
  editMode: boolean;
  onToggleEditMode: () => void;
  onOpenInteractiveMedia?: () => void;
  onDownloadPdf?: (scope: PrintPdfScope) => void;
  mode?: 'full' | 'inti';
}

function formatNipDisplay(nip?: string): string {
  const cleaned = (nip || '').trim();
  if (!cleaned || /^nip\.?\s*-?$/i.test(cleaned) || cleaned === '-') {
    return 'NIP. -';
  }
  if (/^nip\.?\s+/i.test(cleaned)) {
    return `NIP. ${cleaned.replace(/^nip\.?\s+/i, '')}`;
  }
  return `NIP. ${cleaned}`;
}

function formatMapelWithJenjang(mapel: string, jenjang: string): string {
  const cleaned = mapel.trim();
  if (!cleaned) return '';
  if (/\([^)]+\)\s*$/.test(cleaned)) {
    return cleaned;
  }
  return `${cleaned} (${jenjang})`;
}

function stripLeadingNumber(text: string): string {
  return text.trim().replace(/^\d+[\.\)]\s+/, '');
}

function renderBoldLeadText(text: string): React.ReactNode {
  const clean = stripLeadingNumber(text);
  const match = clean.match(/^((?:Pertemuan|Tahap)\s+\d+[^:]*:\s*(?:[^:]{3,65}:)?|[A-Za-z][^:]{2,55}:)\s+(.+)$/i);
  if (match && !/^https?:/i.test(match[1])) {
    return (
      <>
        <strong className="font-bold text-slate-900">{match[1]}</strong> {match[2]}
      </>
    );
  }
  return clean;
}

const SECTION_BAR_CLASS =
  'bg-[#ecfdf5] border-b-2 border-[#065f46] px-3.5 py-2 font-bold text-sm sm:text-[15px] text-slate-900 uppercase tracking-wide';

export const ModuleDocumentView: React.FC<ModuleDocumentViewProps> = ({
  input: rawInput,
  content: rawContent,
  editMode,
  onToggleEditMode,
  onOpenInteractiveMedia,
  onDownloadPdf,
  mode = 'full',
}) => {
  const { input, content } = syncModulePertemuanConsistency(rawInput, rawContent);
  const semesterLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const subjectProfile = getSubjectProfile(input.mapel);
  const atpList = content.desainPembelajaran.alurTujuanPembelajaran || [];
  const alokasiDisplay = input.alokasiWaktu;

  const profilList =
    input.profilPancasila && input.profilPancasila.length > 0
      ? input.profilPancasila
      : PROFIL_PANCASILA_OPTIONS;

  return (
    <div className="space-y-6">
      {/* Mode Edit Teks Langsung */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 p-4 rounded-2xl no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
            <PenLine className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-emerald-950 text-sm">Mode Edit Teks Langsung</h3>
            <p className="text-xs text-emerald-700">
              {editMode
                ? 'Mode edit aktif — klik teks mana saja pada modul di bawah untuk menyunting langsung.'
                : 'Aktifkan untuk langsung mengetik atau mengubah teks pada dokumen.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onDownloadPdf && (
            <button
              type="button"
              onClick={() => onDownloadPdf('inti')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 transition shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-700" />
              <span>Download PDF Modul Ajar (A–F)</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleEditMode}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-md flex items-center gap-2 cursor-pointer ${
              editMode
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
            }`}
          >
            <LockOpen className="w-3.5 h-3.5" />
            <span>{editMode ? 'Nonaktifkan Edit Dokumen' : 'Aktifkan Edit Dokumen'}</span>
          </button>
        </div>
      </div>

      {/* CONTAINER DOKUMEN UTUH */}
      <div
        id="full-document-container"
        className="modul-doc-sheet space-y-6"
        contentEditable={editMode}
        suppressContentEditableWarning
      >
        {/* HEADER DOKUMEN MODUL AJAR — Persis format PDF resmi */}
        <div id="doc-header" className="text-center pt-1 pb-2">
          <h1
            contentEditable={editMode}
            suppressContentEditableWarning
            className="text-lg sm:text-xl font-bold text-slate-950 tracking-wide uppercase outline-none focus:bg-emerald-50/80 rounded p-1"
          >
            MODUL AJAR PEMBELAJARAN (DEEP LEARNING)
          </h1>
        </div>

        {/* SECTION A: IDENTITAS MODUL AJAR */}
        <section id="sec-identitas" className="space-y-4 scroll-mt-28">
          <h2 className={SECTION_BAR_CLASS}>A. IDENTITAS MODUL AJAR</h2>

          <table className="w-full text-xs sm:text-[13px] text-slate-900 border-collapse">
            <tbody>
              {[
                { label: 'Satuan Pendidikan', val: input.schoolName },
                { label: 'Mata Pelajaran', val: formatMapelWithJenjang(input.mapel, input.jenjang) },
                { label: 'Kelas', val: input.kelas },
                { label: 'Fase', val: input.fase },
                { label: 'Semester', val: semesterLabel },
                { label: 'Materi Pelajaran / Topik', val: input.materiPokok, bold: true },
                { label: 'Tahun Pelajaran', val: input.tahunPelajaran },
                { label: 'Alokasi Waktu', val: alokasiDisplay },
                { label: 'Model Pembelajaran', val: input.modelPembelajaran },
                { label: 'Guru Pengampu', val: input.teacherName },
                { label: 'NIP Guru Pengampu', val: formatNipDisplay(input.teacherNip) },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="py-1.5 pr-3 font-bold text-slate-900 w-[33%] sm:w-[30%] align-top">
                    {row.label}
                  </td>
                  <td className="py-1.5 px-1.5 w-[14px] text-slate-900 align-top">:</td>
                  <td
                    className={`py-1.5 pl-1 align-top text-slate-900 ${
                      row.bold ? 'font-bold' : 'font-normal'
                    }`}
                  >
                    {row.val}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* SECTION B: DIMENSI PROFIL LULUSAN */}
        <section id="sec-profil" className="space-y-4 scroll-mt-28 pt-1">
          <h2 className={SECTION_BAR_CLASS}>B. DIMENSI PROFIL LULUSAN</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-3.5">
            {profilList.map((dim, idx) => {
              const { label, detail } = getDimensiProfilLulusanDetail(dim);
              return (
                <div
                  key={`${dim}-${idx}`}
                  className="border border-slate-300 rounded-md overflow-hidden bg-white avoid-break"
                >
                  <div className="bg-slate-100/90 border-b border-slate-200 px-3.5 py-2">
                    <h3 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug">
                      {label}
                    </h3>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <p className="text-xs text-slate-800 leading-relaxed doc-right-align">
                      {detail?.deskripsi ||
                        'Dimensi penguatan karakter Profil Lulusan dalam pembelajaran Kurikulum Merdeka.'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION C: DESAIN PEMBELAJARAN */}
        <section id="sec-desain" className="space-y-4 scroll-mt-28 pt-2">
          <h2 className={SECTION_BAR_CLASS}>C. DESAIN PEMBELAJARAN</h2>

          <table className="w-full table-fixed text-xs sm:text-[13px] border border-slate-400 bg-white">
            <tbody>
              <tr>
                <td className="w-[29%] border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  1. Capaian Pembelajaran (CP)
                </td>
                <td className="w-[71%] border border-slate-400 p-3 text-slate-900 leading-relaxed doc-right-align align-top">
                  {input.capaianPembelajaran}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  2. Tujuan Pembelajaran (TP)
                </td>
                <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed align-top">
                  <ol className="list-decimal list-outside ml-5 space-y-1.5 doc-right-align">
                    {content.desainPembelajaran.tujuanPembelajaran.map((tp, idx) => (
                      <li key={idx} className="doc-right-align">
                        {stripLeadingNumber(tp)}
                      </li>
                    ))}
                  </ol>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  3. Alur Tujuan Pembelajaran (ATP)
                </td>
                <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed align-top space-y-2.5">
                  {atpList.map((atp, idx) => (
                    <p key={idx} className="doc-right-align">
                      {renderBoldLeadText(atp)}
                    </p>
                  ))}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  4. Pemahaman Bermakna
                </td>
                <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed doc-right-align align-top">
                  {content.desainPembelajaran.pemahamanBermakna}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  5. Pertanyaan Pemantik
                </td>
                <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed align-top">
                  <ol className="list-decimal list-outside ml-5 space-y-1.5 doc-right-align">
                    {content.desainPembelajaran.pertanyaanPemantik.map((q, idx) => (
                      <li key={idx} className="doc-right-align">
                        {stripLeadingNumber(q)}
                      </li>
                    ))}
                  </ol>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  6. Kemitraan &amp; Lingkungan
                </td>
                <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed doc-right-align align-top">
                  {content.desainPembelajaran.kemitraanPembelajaran}{' '}
                  {content.desainPembelajaran.lingkunganPembelajaran}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  7. Pemanfaatan Digital
                </td>
                <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed doc-right-align align-top space-y-2.5">
                  <p className="doc-right-align">{content.desainPembelajaran.pemanfaatanDigital}</p>
                  {onOpenInteractiveMedia && (
                    <button
                      type="button"
                      onClick={onOpenInteractiveMedia}
                      className="no-print inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-sans font-bold shadow-sm cursor-pointer"
                    >
                      <MonitorPlay className="w-3.5 h-3.5 text-amber-300" />
                      <span>Buka Media Pembelajaran Interaktif</span>
                    </button>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* SECTION D: PENGALAMAN BELAJAR */}
        <section id="sec-pengalaman" className="space-y-5 scroll-mt-28 pt-2">
          <div className="space-y-2.5">
            <h2 className={SECTION_BAR_CLASS}>
              D. PENGALAMAN BELAJAR (
              {content.pengalamanBelajar.pertemuanList.length === 1
                ? 'PERTEMUAN KE-1'
                : `${content.pengalamanBelajar.pertemuanList.length}x PERTEMUAN`}
              )
            </h2>

            {content.pengalamanBelajar.pertemuanList.length > 1 && (
              <div className="no-print flex flex-wrap items-center gap-2">
                {content.pengalamanBelajar.pertemuanList.map((p) => (
                  <button
                    key={p.pertemuanKe}
                    type="button"
                    onClick={() => {
                      const el = document.getElementById(`sec-pertemuan-${p.pertemuanKe}`);
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold transition cursor-pointer"
                  >
                    <span>Pertemuan {p.pertemuanKe}</span>
                    <span className="text-[10px] font-medium text-emerald-700 truncate max-w-[180px]">
                      — {p.judulPertemuan}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            {content.pengalamanBelajar.pertemuanList.map((p) => (
              <div
                key={p.pertemuanKe}
                id={`sec-pertemuan-${p.pertemuanKe}`}
                className="space-y-3 scroll-mt-28"
              >
                <div className="bg-[#ecfdf5] border border-emerald-200 border-l-4 border-l-[#065f46] rounded-md px-4 py-3 avoid-break">
                  <h3 className="font-bold text-[#065f46] text-xs sm:text-sm">
                    Pertemuan Ke-{p.pertemuanKe}: {p.judulPertemuan} ({p.alokasiWaktu})
                  </h3>
                  <p className="text-xs text-slate-900 mt-1 leading-relaxed doc-right-align">
                    <strong className="font-bold">Tujuan Khusus:</strong> {p.tujuanKhusus}
                  </p>
                </div>

                <table className="w-full table-fixed text-xs sm:text-[13px] border border-slate-400 bg-white">
                  <tbody>
                    <tr>
                      <td className="w-[24%] border border-slate-400 p-3 font-bold text-slate-900 align-top">
                        1. Pendahuluan
                      </td>
                      <td className="w-[76%] border border-slate-400 p-3 text-slate-900 leading-relaxed align-top">
                        <ol className="list-decimal list-outside ml-5 space-y-1 doc-right-align">
                          {p.pendahuluan.map((step, i) => (
                            <li key={i} className="doc-right-align">
                              {renderBoldLeadText(step)}
                            </li>
                          ))}
                        </ol>
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                        2. Kegiatan Inti (Deep Learning)
                      </td>
                      <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed align-top space-y-3">
                        <div>
                          <h4 className="font-bold text-slate-950 mb-1">
                            a. Memahami (Mindful &amp; Meaningful)
                          </h4>
                          <ol className="list-decimal list-outside ml-5 space-y-1.5 doc-right-align">
                            {p.memahami.map((item, i) => (
                              <li key={i} className="doc-right-align">
                                {renderBoldLeadText(item)}
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-950 mb-1">
                            b. Mengaplikasikan (Deep &amp; Differentiated)
                          </h4>
                          <ol className="list-decimal list-outside ml-5 space-y-1.5 doc-right-align">
                            {p.mengaplikasikan.map((item, i) => (
                              <li key={i} className="doc-right-align">
                                {renderBoldLeadText(item)}
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-950 mb-1">
                            c. Refleksi (Joyful Learning)
                          </h4>
                          <ol className="list-decimal list-outside ml-5 space-y-1.5 doc-right-align">
                            {p.refleksiInti.map((item, i) => (
                              <li key={i} className="doc-right-align">
                                {renderBoldLeadText(item)}
                              </li>
                            ))}
                          </ol>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                        3. Penutup
                      </td>
                      <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed align-top">
                        <ol className="list-decimal list-outside ml-5 space-y-1.5 doc-right-align">
                          {p.penutup.map((step, i) => (
                            <li key={i} className="doc-right-align">
                              {renderBoldLeadText(step)}
                            </li>
                          ))}
                        </ol>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION E: ASESMEN PEMBELAJARAN */}
        <section id="sec-asesmen" className="space-y-4 scroll-mt-28 pt-2 avoid-break">
          <h2 className={SECTION_BAR_CLASS}>E. ASESMEN PEMBELAJARAN</h2>

          <table className="w-full table-fixed text-xs sm:text-[13px] border border-slate-400 bg-white">
            <tbody>
              <tr>
                <td className="w-[29%] border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  1. Asesmen Diagnostik
                </td>
                <td className="w-[71%] border border-slate-400 p-3 text-slate-900 leading-relaxed doc-right-align align-top">
                  {content.asesmenRingkasan.diagnostik}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  2. Asesmen Formatif
                </td>
                <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed doc-right-align align-top">
                  {content.asesmenRingkasan.formatif}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 p-3 font-bold text-slate-900 align-top">
                  3. Asesmen Sumatif
                </td>
                <td className="border border-slate-400 p-3 text-slate-900 leading-relaxed doc-right-align align-top">
                  {content.asesmenRingkasan.sumatif}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* SECTION F: GLOSARIUM, DAFTAR PUSTAKA & PENGESAHAN */}
        <section id="sec-glosarium" className="space-y-4 scroll-mt-28 pt-2">
          <h2 className={SECTION_BAR_CLASS}>F. GLOSARIUM, DAFTAR PUSTAKA &amp; PENGESAHAN</h2>

          <table className="w-full table-fixed text-xs sm:text-[13px] border border-slate-400 bg-white">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="p-2.5 w-[29%] border border-slate-400 text-left font-bold">
                  Istilah
                </th>
                <th className="p-2.5 w-[71%] border border-slate-400 text-left font-bold">
                  Penjelasan Lengkap
                </th>
              </tr>
            </thead>
            <tbody>
              {content.lampiran10GlosariumPustaka.glosarium.map((g, idx) => (
                <tr key={idx} className="avoid-break">
                  <td className="p-2.5 font-bold text-slate-900 align-top border border-slate-400">
                    {g.istilah}
                  </td>
                  <td className="p-2.5 align-top border border-slate-400 text-slate-900 leading-relaxed doc-right-align">
                    {g.penjelasan}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="space-y-1.5 text-xs sm:text-[13px] text-slate-900 pt-1">
            <h3 className="font-bold text-slate-950">Daftar Pustaka:</h3>
            <ol className="list-decimal list-outside ml-5 space-y-1 doc-right-align leading-relaxed">
              {content.lampiran10GlosariumPustaka.daftarPustaka.map((dp, i) => (
                <li key={i} className="doc-right-align">
                  {stripLeadingNumber(dp)}
                </li>
              ))}
            </ol>
          </div>

          {/* LEMBAR PENGESAHAN MODUL AJAR (TTD KEPSEK, STEMPEL & TTD GURU MAPEL) */}
          <PengesahanSignaturesBlock input={input} hideTopBorder useMapelJenjangLabel />
        </section>

        {/* SECTION G: 9 LAMPIRAN LENGKAP (Masing-masing penuh 1 halaman A4) */}
        {mode !== 'inti' && (
          <section id="sec-lampiran" className="modul-page-break space-y-8 scroll-mt-28 pt-4">
            <div id="sec-lampiran-header" className="space-y-1">
              <h2 className={SECTION_BAR_CLASS}>
                G. LAMPIRAN PEMBELAJARAN LENGKAP (LAMPIRAN 1 – 9)
              </h2>
              <p className="text-xs text-slate-600 pt-1 font-sans">
                Berisi sembilan instrumen perangkat pembelajaran lengkap yang tertata otomatis, penuh satu halaman per lampiran, dan siap cetak ukuran A4.
              </p>
            </div>

          <div className="space-y-10 lampiran-list-container">
            {/* LAMPIRAN 1: ASESMEN DIAGNOSTIK */}
            <div
              id="lampiran-asesmen-diagnostik"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-teal-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <ClipboardCheck className="w-5 h-5 text-emerald-700" />
                    <span>Lampiran 1. Instrumen Asesmen Diagnostik (Awal Pembelajaran)</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-blue-100 text-blue-900 font-extrabold px-3 py-1 rounded-full border border-blue-200 shadow-sm">
                      Kognitif &amp; Non-Kognitif
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-asesmen-diagnostik')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 1</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align">
                  {content.lampiran1Diagnostik.pengantar}
                </p>

                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-xs sm:text-sm text-emerald-900">
                    A. Daftar Pertanyaan Diagnostik Non-Kognitif (Kesiapan &amp; Minat Murid)
                  </h4>
                  <ol className="list-decimal list-outside ml-5 text-xs text-slate-700 space-y-1.5 doc-right-align">
                    {content.lampiran1Diagnostik.instrumenNonKognitif.map((q, i) => (
                      <li key={i} className="doc-right-align">
                        {q}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-xs sm:text-sm text-emerald-900">
                    B. Daftar Pertanyaan Diagnostik Kognitif (Pemetaan Awal Materi)
                  </h4>
                  <ol className="list-decimal list-outside ml-5 text-xs text-slate-700 space-y-1.5 doc-right-align">
                    {content.lampiran1Diagnostik.instrumenKognitif.map((q, i) => (
                      <li key={i} className="doc-right-align">
                        {q}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                  <h4 className="font-bold text-xs text-slate-900">
                    C. Format Pemetaan Kesiapan Belajar Murid ({input.kelas} · {input.mapel})
                  </h4>
                  <table className="w-full table-fixed text-[11px] border border-slate-300">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-300 p-1.5 w-[34px]">No</th>
                        <th className="border border-slate-300 p-1.5 w-[26%]">Nama Murid</th>
                        <th className="border border-slate-300 p-1.5 w-[24%]">Gaya Belajar / Minat</th>
                        <th className="border border-slate-300 p-1.5 w-[24%]">Pemahaman Awal</th>
                        <th className="border border-slate-300 p-1.5">Kelompok (A / B / C)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 2, 3, 4].map((num) => (
                        <tr key={num}>
                          <td className="border border-slate-300 p-2 text-center tabular-nums">{num}</td>
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-auto bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs text-slate-800 doc-right-align leading-relaxed">
                <span className="font-bold text-emerald-950">D. Tindak Lanjut Hasil Pemetaan &amp; Diferensiasi Guru: </span>
                {content.lampiran1Diagnostik.tindakLanjutPemetaan}
              </div>
            </div>

            {/* LAMPIRAN 2: PENILAIAN SIKAP (NON-TES) */}
            <div
              id="lampiran-penilaian-sikap"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-emerald-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <UserCheck className="w-5 h-5 text-emerald-700" />
                    <span>Lampiran 2. Penilaian Non-Tes (Observasi Sikap &amp; Karakter)</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-emerald-100 text-emerald-900 font-extrabold px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                      {input.jenjang === 'MI' ? 'Rubrik Profil Lulusan & PPRA' : 'Rubrik Profil Lulusan'}
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-penilaian-sikap')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 2</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align">
                  {content.lampiran2PenilaianSikap.pengantar}
                </p>

                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                  <table className="w-full table-fixed text-[11px] sm:text-xs border-collapse">
                    <thead>
                      <tr className="bg-emerald-900 text-white">
                        <th className="p-2 w-[15%] border-r border-emerald-800">Aspek Sikap</th>
                        <th className="p-2 w-[21%] border-r border-emerald-800">Indikator</th>
                        <th className="p-2 w-[16%] border-r border-emerald-800">Sangat Baik (4)</th>
                        <th className="p-2 w-[16%] border-r border-emerald-800">Baik (3)</th>
                        <th className="p-2 w-[16%] border-r border-emerald-800">Cukup (2)</th>
                        <th className="p-2 w-[16%]">Bimbingan (1)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {content.lampiran2PenilaianSikap.aspekSikap.map((row, idx) => (
                        <tr key={idx}>
                          <td className="p-2 font-bold text-slate-900 align-top border-r border-slate-200">
                            {row.aspek}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200 doc-right-align">
                            {row.indikator}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200 doc-right-align">
                            {row.skor4}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200 doc-right-align">
                            {row.skor3}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200 doc-right-align">
                            {row.skor2}
                          </td>
                          <td className="p-2 align-top doc-right-align">{row.skor1}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Format Lembar Observasi Harian */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                  <h4 className="font-bold text-xs text-slate-900">
                    Lembar Pencatatan Observasi Sikap Murid ({input.kelas} · Semester {input.semester})
                  </h4>
                  <table className="w-full table-fixed text-[11px] border border-slate-300">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-300 p-1.5 w-[34px]">No</th>
                        <th className="border border-slate-300 p-1.5 w-[25%]">Nama Murid</th>
                        {content.lampiran2PenilaianSikap.aspekSikap.map((_, aIdx) => (
                          <th key={aIdx} className="border border-slate-300 p-1.5">
                            Aspek {aIdx + 1}
                          </th>
                        ))}
                        <th className="border border-slate-300 p-1.5 w-[11%]">Nilai</th>
                        <th className="border border-slate-300 p-1.5 w-[22%]">Catatan Pembinaan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <tr key={num}>
                          <td className="border border-slate-300 p-2 text-center tabular-nums">{num}</td>
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                          {content.lampiran2PenilaianSikap.aspekSikap.map((_, aIdx) => (
                            <td key={aIdx} className="border border-slate-300 p-2">&nbsp;</td>
                          ))}
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-auto bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-700 doc-right-align leading-relaxed">
                <span className="font-bold text-slate-900">Keterangan Jurnal Guru &amp; Predikat Sikap: </span>
                {content.lampiran2PenilaianSikap.jurnalObservasiKeterangan}
              </div>
            </div>

            {/* LAMPIRAN 3: ASESMEN FORMATIF & PRAKTIK */}
            <div
              id="lampiran-asesmen-formatif"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-teal-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <ClipboardList className="w-5 h-5 text-emerald-700" />
                    <span>{subjectProfile.lampiran3Heading}</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-teal-100 text-teal-900 font-extrabold px-3 py-1 rounded-full border border-teal-200 shadow-sm">
                      Unjuk Kerja Murid
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-asesmen-formatif')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 3</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align">
                  {content.lampiran3AsesmenFormatif.pengantar}
                </p>

                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                  <table className="w-full table-fixed text-[11px] sm:text-xs border-collapse">
                    <thead>
                      <tr className="bg-teal-900 text-white">
                        <th className="p-2 w-[20%] border-r border-teal-800">Kriteria Penilaian</th>
                        <th className="p-2 w-[20%] border-r border-teal-800">Sangat Baik (4)</th>
                        <th className="p-2 w-[20%] border-r border-teal-800">Baik (3)</th>
                        <th className="p-2 w-[20%] border-r border-teal-800">Cukup (2)</th>
                        <th className="p-2 w-[20%]">Perlu Bimbingan (1)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {content.lampiran3AsesmenFormatif.rubrikPraktik.map((row, idx) => (
                        <tr key={idx}>
                          <td className="p-2 font-bold text-slate-900 align-top border-r border-slate-200">
                            {row.kriteria}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200 doc-right-align">
                            {row.sangatBaik}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200 doc-right-align">
                            {row.baik}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200 doc-right-align">
                            {row.cukup}
                          </td>
                          <td className="p-2 align-top doc-right-align">{row.perluBimbingan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                  <h4 className="font-bold text-xs text-slate-900">
                    {subjectProfile.lampiran3ChecklistTitle} ({input.kelas} · Semester {input.semester})
                  </h4>
                  <table className="w-full table-fixed text-[11px] border border-slate-300">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-300 p-1.5 w-[34px]">No</th>
                        <th className="border border-slate-300 p-1.5 w-[26%]">Nama Murid</th>
                        {content.lampiran3AsesmenFormatif.rubrikPraktik.map((_, kIdx) => (
                          <th key={kIdx} className="border border-slate-300 p-1.5">
                            Kriteria {kIdx + 1}
                          </th>
                        ))}
                        <th className="border border-slate-300 p-1.5 w-[13%]">Nilai Akhir</th>
                        <th className="border border-slate-300 p-1.5 w-[15%]">Ket. Tuntas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <tr key={num}>
                          <td className="border border-slate-300 p-2 text-center tabular-nums">{num}</td>
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                          {content.lampiran3AsesmenFormatif.rubrikPraktik.map((_, kIdx) => (
                            <td key={kIdx} className="border border-slate-300 p-2">&nbsp;</td>
                          ))}
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                          <td className="border border-slate-300 p-2">&nbsp;</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-auto bg-teal-50/80 border border-teal-200 rounded-xl p-4 text-xs text-teal-950 doc-right-align leading-relaxed">
                <span className="font-bold">Panduan Penskoran Formatif &amp; Umpan Balik: </span>
                {content.lampiran3AsesmenFormatif.panduanPenilaianHarian}
              </div>
            </div>

            {/* LAMPIRAN 4: ASESMEN SUMATIF */}
            <div
              id="lampiran-asesmen-sumatif"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-emerald-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-3.5">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <Award className="w-5 h-5 text-emerald-700" />
                    <span>Lampiran 4. Asesmen Sumatif (Kisi-Kisi, Soal &amp; Penskoran)</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-amber-100 text-amber-900 font-extrabold px-3 py-1 rounded-full border border-amber-200 shadow-sm">
                      Evaluasi Akhir
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-asesmen-sumatif')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 4</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align">
                  {content.lampiran4AsesmenSumatif.pengantar}
                </p>

                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                  <table className="w-full table-fixed text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-800 text-white">
                        <th className="p-2 w-[36px] border-r border-slate-700">No</th>
                        <th className="p-2 border-r border-slate-700">Indikator Soal</th>
                        <th className="p-2 w-[22%] border-r border-slate-700">Level Kognitif</th>
                        <th className="p-2 w-[24%]">Bentuk &amp; Nomor Soal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {content.lampiran4AsesmenSumatif.kisiKisi.map((k) => (
                        <tr key={k.no}>
                          <td className="p-2 text-center font-bold tabular-nums align-top border-r border-slate-200">
                            {k.no}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200 doc-right-align">
                            {k.indikator}
                          </td>
                          <td className="p-2 align-top border-r border-slate-200">{k.levelKognitif}</td>
                          <td className="p-2 align-top">{k.bentukSoal}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                  <h4 className="font-bold text-slate-900">A. Soal Pilihan Ganda &amp; Kunci Jawaban</h4>
                  {content.lampiran4AsesmenSumatif.soalPilihanGanda.map((q) => (
                    <div key={q.nomor} className="doc-right-align">
                      <p className="font-semibold text-slate-900">
                        {q.nomor}. {q.pertanyaan}
                      </p>
                      <p className="pl-4 text-slate-700">
                        {q.pilihan.join('   ·   ')}{' '}
                        <span className="font-bold text-emerald-800">(Kunci: {q.kunciJawaban})</span>
                      </p>
                    </div>
                  ))}
                  <h4 className="font-bold text-slate-900 pt-2">B. Soal Uraian HOTS &amp; Pedoman Jawaban</h4>
                  {content.lampiran4AsesmenSumatif.soalUraian.map((u) => (
                    <div key={u.nomor} className="doc-right-align">
                      <p className="font-semibold text-slate-900">
                        {u.nomor}. {u.pertanyaan} <span className="tabular-nums">(Skor Maks: {u.skorMaks})</span>
                      </p>
                      <p className="pl-4 text-slate-600">Pedoman: {u.pedomanJawaban}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 doc-right-align leading-relaxed">
                <span className="font-bold">Rumus Pengolahan Nilai Akhir &amp; KKTP: </span>
                {content.lampiran4AsesmenSumatif.rumusNilaiAkhir}
              </div>
            </div>

            {/* LAMPIRAN 5: REFLEKSI DAN UMPAN BALIK */}
            <div
              id="lampiran-refleksi"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-emerald-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <MessageSquare className="w-5 h-5 text-emerald-700" />
                    <span>Lampiran 5. Lembar Refleksi dan Umpan Balik Peserta Didik</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-purple-100 text-purple-900 font-extrabold px-3 py-1 rounded-full border border-purple-200 shadow-sm">
                      Evaluasi Diri
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-refleksi')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 5</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align">
                  {content.lampiran5Refleksi.pengantar}
                </p>

                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-xs sm:text-sm text-emerald-900">
                    A. Pertanyaan Refleksi Murid (Diisi Setelah Pembelajaran)
                  </h4>
                  <ol className="list-decimal list-outside ml-5 text-xs text-slate-700 space-y-2 doc-right-align">
                    {content.lampiran5Refleksi.refleksiPesertaDidik.map((r, i) => (
                      <li key={i} className="doc-right-align">
                        {r}
                        <div className="mt-1 border-b border-dashed border-slate-300 h-4" />
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <h4 className="font-bold text-xs sm:text-sm text-emerald-900">
                    B. Refleksi Guru Pengampu (Evaluasi Pelaksanaan Pembelajaran)
                  </h4>
                  <ol className="list-decimal list-outside ml-5 text-xs text-slate-700 space-y-1.5 doc-right-align">
                    {content.lampiran5Refleksi.refleksiPendidik.map((r, i) => (
                      <li key={i} className="doc-right-align">
                        {r}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                  <h4 className="font-bold text-xs text-slate-900">
                    C. Lembar Umpan Balik Antarteman (Peer Feedback Kelompok)
                  </h4>
                  <table className="w-full table-fixed text-[11px] border border-slate-300">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-300 p-1.5 w-[32px]">No</th>
                        <th className="border border-slate-300 p-1.5">Pernyataan Sikap &amp; Kerja Sama Teman</th>
                        <th className="border border-slate-300 p-1.5 w-[10%] text-center">Ya</th>
                        <th className="border border-slate-300 p-1.5 w-[12%] text-center">Cukup</th>
                        <th className="border border-slate-300 p-1.5 w-[17%] text-center">Perlu Dibina</th>
                      </tr>
                    </thead>
                    <tbody>
                      {content.lampiran5Refleksi.lembarUmpanBalikTeman.map((u, i) => (
                        <tr key={i}>
                          <td className="border border-slate-300 p-1.5 text-center tabular-nums">{i + 1}</td>
                          <td className="border border-slate-300 p-1.5 doc-right-align">{u}</td>
                          <td className="border border-slate-300 p-1.5 text-center">[ &nbsp; ]</td>
                          <td className="border border-slate-300 p-1.5 text-center">[ &nbsp; ]</td>
                          <td className="border border-slate-300 p-1.5 text-center">[ &nbsp; ]</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-auto bg-purple-50/70 border border-purple-200 rounded-xl p-3.5 text-xs text-purple-950 doc-right-align">
                <span className="font-bold">Catatan Rencana Perbaikan Guru: </span>
                Guru merangkum temuan refleksi murid dan pengamatan diri sebagai dasar penyesuaian metode, media, serta pengelompokan belajar pada pertemuan {input.mapel} berikutnya.
              </div>
            </div>

            {/* LAMPIRAN 6: MATERI PEMBELAJARAN LENGKAP */}
            <div
              id="lampiran-materi"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-teal-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-3.5">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <BookOpen className="w-5 h-5 text-emerald-700" />
                    <span>{subjectProfile.lampiran6Heading}</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-emerald-100 text-emerald-900 font-extrabold px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                      Bahan Ajar Guru &amp; Murid
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-materi')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 6</span>
                      </button>
                    )}
                  </div>
                </div>

                <h4 className="font-serif-title font-bold text-base text-slate-900 text-center">
                  {content.lampiran6MateriLengkap.judulMateri}
                </h4>

                <div className="bg-white border-2 border-emerald-700 rounded-2xl p-3.5 space-y-1.5 shadow-sm">
                  <p className="text-xs font-bold text-emerald-900">
                    {subjectProfile.lampiran6DalilBoxLabel} ({content.lampiran6MateriLengkap.dalilNaqli.sumber})
                  </p>
                  <p className="font-arabic text-xl sm:text-2xl text-right text-slate-900">
                    {content.lampiran6MateriLengkap.dalilNaqli.teksArab}
                  </p>
                  <p className="text-xs italic text-slate-600 doc-right-align">
                    {content.lampiran6MateriLengkap.dalilNaqli.transliterasi}
                  </p>
                  <p className="text-xs text-slate-800 doc-right-align">
                    <span className="font-bold">Artinya: </span>&ldquo;
                    {content.lampiran6MateriLengkap.dalilNaqli.terjemahan}&rdquo;
                  </p>
                </div>

                <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  <h4 className="font-bold text-emerald-900 text-xs sm:text-sm">A. Uraian Materi Pokok</h4>
                  {content.lampiran6MateriLengkap.uraianMendalam.map((para, idx) => (
                    <p key={idx} className="doc-right-align">
                      {para}
                    </p>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                    <h4 className="font-bold text-xs text-emerald-900">
                      {subjectProfile.lampiran6KonsepHeading}
                    </h4>
                    <ol className="list-decimal list-outside ml-4 text-[11px] sm:text-xs text-slate-700 space-y-1 doc-right-align">
                      {content.lampiran6MateriLengkap.tajwidAtauKonsepKunci.map((t, i) => (
                        <li key={i} className="doc-right-align">
                          {t}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                    <h4 className="font-bold text-xs text-emerald-900">
                      {subjectProfile.lampiran6ImplementasiHeading}
                    </h4>
                    <ol className="list-decimal list-outside ml-4 text-[11px] sm:text-xs text-slate-700 space-y-1 doc-right-align">
                      {content.lampiran6MateriLengkap.implementasiKehidupan.map((imp, i) => (
                        <li key={i} className="doc-right-align">
                          {imp}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>

              <div className="mt-auto bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-950 doc-right-align">
                <span className="font-bold">Intisari Pembelajaran: </span>
                Penguasaan materi &ldquo;{input.materiPokok}&rdquo; ({input.mapel}) tidak berhenti pada hafalan di kelas, melainkan diamalkan secara konsisten dalam ibadah, adab berbicara, dan kepedulian antarsesama.
              </div>
            </div>

            {/* LAMPIRAN 7: MEDIA PEMBELAJARAN DIGITAL */}
            <div
              id="lampiran-media"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-emerald-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <Laptop className="w-5 h-5 text-emerald-700" />
                    <span>Lampiran 7. Media Pembelajaran Digital &amp; Tautan Relevan</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-emerald-100 text-emerald-900 font-extrabold px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                      TPACK &amp; Digital
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-media')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 7</span>
                      </button>
                    )}
                    {onOpenInteractiveMedia && (
                      <button
                        type="button"
                        onClick={onOpenInteractiveMedia}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                      >
                        <MonitorPlay className="w-3.5 h-3.5 text-amber-300" />
                        <span>Buka Media Pembelajaran Terintegrasi</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align">
                  {content.lampiran7MediaDigital.pengantar}
                </p>

                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                  <table className="w-full table-fixed text-xs border-collapse">
                    <thead>
                      <tr className="bg-emerald-900 text-white">
                        <th className="p-2.5 w-[24%] border-r border-emerald-800">Nama Media / Platform</th>
                        <th className="p-2.5 w-[16%] border-r border-emerald-800">Jenis Media</th>
                        <th className="p-2.5 w-[38%] border-r border-emerald-800">Kegunaan Dalam Pembelajaran</th>
                        <th className="p-2.5 w-[22%]">Sumber / Tautan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {content.lampiran7MediaDigital.daftarMedia.map((m, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-bold text-slate-900 align-top border-r border-slate-200">
                            {m.namaMedia}
                          </td>
                          <td className="p-2.5 align-top border-r border-slate-200">{m.jenis}</td>
                          <td className="p-2.5 align-top border-r border-slate-200 doc-right-align">
                            {m.kegunaanDalamKelas}
                          </td>
                          <td className="p-2.5 align-top text-teal-800 break-words">{m.tautanAtauSumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                  <h4 className="font-bold text-emerald-900">
                    B. Skenario Langkah Penggunaan Media Dalam Kelas (Alur TPACK)
                  </h4>
                  <ol className="list-decimal list-outside ml-5 space-y-1.5 text-slate-700 doc-right-align">
                    <li className="doc-right-align">
                      <span className="font-semibold text-slate-900">Tahap Pendahuluan &amp; Apersepsi: </span>
                      Guru menayangkan slide/audio pengantar terkait &ldquo;{input.materiPokok}&rdquo; selama 5–7 menit untuk memusatkan perhatian murid, membangun rasa ingin tahu, dan mencontohkan pelafalan awal yang benar.
                    </li>
                    <li className="doc-right-align">
                      <span className="font-semibold text-slate-900">Tahap Inti Eksplorasi &amp; Interaktif: </span>
                      Murid secara berkelompok menggunakan kartu flash digital/cetak dan rujukan teks resmi {input.mapel} untuk membedah konsep kunci, melatih bacaan berharakat, serta mengerjakan simulasi kasus di kelas.
                    </li>
                    <li className="doc-right-align">
                      <span className="font-semibold text-slate-900">Tahap Penutup &amp; Evaluasi Gamifikasi: </span>
                      Guru memandu kuis interaktif singkat melalui media pembelajaran terintegrasi guna mengecek ketercapaian materi secara menyenangkan sebelum penugasan pembiasaan di rumah.
                    </li>
                  </ol>
                </div>
              </div>

              <div className="mt-auto bg-white border border-slate-200 rounded-xl p-4 space-y-2 doc-right-align text-xs">
                <h4 className="font-bold text-slate-900">
                  C. Panduan Pemanfaatan Teknologi Secara Aman, Mendidik &amp; Cadangan Luring
                </h4>
                <p className="text-slate-700 leading-relaxed">
                  {content.lampiran7MediaDigital.panduanPemanfaatanAman}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] text-slate-600">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                    <span className="font-bold text-slate-800 block">Pendampingan Aktif:</span>
                    Semua tautan dan tayangan diputar di bawah kendali guru tanpa iklan bebas.
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                    <span className="font-bold text-slate-800 block">Keseimbangan Layar:</span>
                    Maksimal 20–30% durasi JP; selebihnya diskusi lisan, praktik langsung, dan menulis manual.
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                    <span className="font-bold text-slate-800 block">Rencana Cadangan Luring:</span>
                    Tersedia kartu kata/konsep cetak dan LKPD fisik bila listrik atau internet terkendala.
                  </div>
                </div>
              </div>
            </div>

            {/* LAMPIRAN 8: LKPD TERSTRUKTUR */}
            <div
              id="lampiran-lkpd-cetak"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-amber-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-3.5">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-amber-700" />
                    <span>Lampiran 8. Lembar Kerja Peserta Didik (LKPD) Terstruktur &amp; Rubrik</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-amber-100 text-amber-900 font-extrabold px-3 py-1 rounded-full border border-amber-200 shadow-sm">
                      Instrumen Kerja Murid
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-lkpd-cetak')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 8</span>
                      </button>
                    )}
                  </div>
                </div>

                <h4 className="font-serif-title font-bold text-base text-slate-900 text-center">
                  {content.lampiran8Lkpd.judulLkpd}
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align">
                  {content.lampiran8Lkpd.pengantar}
                </p>

                <table className="w-full table-fixed bg-white border border-slate-300 text-xs">
                  <tbody>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-bold w-[130px] bg-slate-50 border-r border-slate-300 align-top">
                        Nama / Kelompok
                      </td>
                      <td className="p-2 border-r border-slate-300 align-top">
                        ............................................
                      </td>
                      <td className="p-2 font-bold w-[100px] bg-slate-50 border-r border-slate-300 align-top">
                        Kelas / Sem
                      </td>
                      <td className="p-2 align-top">
                        {input.kelas} / Sem {input.semester}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-1 text-xs">
                  <p className="font-bold text-slate-900">Petunjuk Pengerjaan:</p>
                  <ol className="list-decimal list-outside ml-5 space-y-0.5 doc-right-align">
                    {content.lampiran8Lkpd.petunjukBelajar.map((pt, i) => (
                      <li key={i} className="doc-right-align">
                        {pt}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="space-y-3">
                  {content.lampiran8Lkpd.tugasPerPertemuan.map((t) => (
                    <div key={t.nomor} className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                      <p className="font-bold text-amber-950">
                        Aktivitas {t.nomor}: {t.judulAktivitas}
                      </p>
                      <p className="text-slate-700 doc-right-align">{t.instruksi}</p>
                      <ol className="list-decimal list-outside ml-5 space-y-1 doc-right-align">
                        {t.daftarSoal.map((s, i) => (
                          <li key={i} className="doc-right-align">
                            {s}
                          </li>
                        ))}
                      </ol>
                      <div
                        className={`border border-dashed border-slate-300 rounded-lg p-2.5 text-[11px] text-slate-500 ${
                          content.lampiran8Lkpd.tugasPerPertemuan.length === 1 ? 'min-h-[120px]' : 'min-h-[42px]'
                        }`}
                      >
                        <p>{t.catatanJawaban}</p>
                        {content.lampiran8Lkpd.tugasPerPertemuan.length === 1 && (
                          <div className="mt-3 space-y-4">
                            <div className="border-b border-dotted border-slate-300" />
                            <div className="border-b border-dotted border-slate-300" />
                            <div className="border-b border-dotted border-slate-300" />
                            <div className="border-b border-dotted border-slate-300" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto space-y-2">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 doc-right-align">
                  <span className="font-bold">Rubrik Penilaian LKPD: </span>
                  {content.lampiran8Lkpd.rubrikPenilaianLkpd}
                </div>
                <table className="w-full table-fixed bg-white border border-slate-300 text-[11px]">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 p-1.5">Skor Ketepatan Isi (40%)</th>
                      <th className="border border-slate-300 p-1.5">Skor Kerapian Karya (30%)</th>
                      <th className="border border-slate-300 p-1.5">Skor Kolaborasi (30%)</th>
                      <th className="border border-slate-300 p-1.5">Nilai Akhir &amp; Paraf Guru</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-300 p-2.5 text-center">&nbsp;</td>
                      <td className="border border-slate-300 p-2.5 text-center">&nbsp;</td>
                      <td className="border border-slate-300 p-2.5 text-center">&nbsp;</td>
                      <td className="border border-slate-300 p-2.5 text-center">&nbsp;</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* LAMPIRAN 9: PENGAYAAN & REMEDIAL */}
            <div
              id="lampiran-pengayaan"
              className="lampiran-page bg-gradient-to-br from-slate-50 to-teal-50/30 p-6 sm:p-7 rounded-2xl border border-slate-200/80 scroll-mt-28 shadow-sm"
            >
              <div className="space-y-3.5">
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2.5">
                    <ArrowUpRight className="w-5 h-5 text-emerald-700" />
                    <span>Lampiran 9. Program Pengayaan dan Remedial Berkelanjutan</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs bg-teal-100 text-teal-900 font-extrabold px-3 py-1 rounded-full border border-teal-200 shadow-sm">
                      Tindak Lanjut KKTP
                    </span>
                    {onDownloadPdf && (
                      <button
                        type="button"
                        onClick={() => onDownloadPdf('lampiran-pengayaan')}
                        className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Download PDF Lampiran 9</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align">
                  {content.lampiran9PengayaanRemedial.pengantar}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                    <h4 className="font-bold text-emerald-900 border-b border-slate-100 pb-1.5">
                      A. Program Pengayaan
                    </h4>
                    <p className="doc-right-align">
                      <span className="font-semibold">Sasaran: </span>
                      {content.lampiran9PengayaanRemedial.programPengayaan.sasaran}
                    </p>
                    <p className="doc-right-align">
                      <span className="font-semibold">Tujuan: </span>
                      {content.lampiran9PengayaanRemedial.programPengayaan.tujuan}
                    </p>
                    <ol className="list-decimal list-outside ml-4 space-y-1 doc-right-align">
                      {content.lampiran9PengayaanRemedial.programPengayaan.kegiatan.map((k, i) => (
                        <li key={i} className="doc-right-align">
                          {k}
                        </li>
                      ))}
                    </ol>
                    <p className="text-slate-600 doc-right-align">
                      {content.lampiran9PengayaanRemedial.programPengayaan.pelaksanaan}
                    </p>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                    <h4 className="font-bold text-amber-900 border-b border-slate-100 pb-1.5">
                      B. Program Remedial
                    </h4>
                    <p className="doc-right-align">
                      <span className="font-semibold">Sasaran: </span>
                      {content.lampiran9PengayaanRemedial.programRemedial.sasaran}
                    </p>
                    <p className="doc-right-align">
                      <span className="font-semibold">Tujuan: </span>
                      {content.lampiran9PengayaanRemedial.programRemedial.tujuan}
                    </p>
                    <ol className="list-decimal list-outside ml-4 space-y-1 doc-right-align">
                      {content.lampiran9PengayaanRemedial.programRemedial.kegiatan.map((k, i) => (
                        <li key={i} className="doc-right-align">
                          {k}
                        </li>
                      ))}
                    </ol>
                    <p className="text-slate-600 doc-right-align">
                      {content.lampiran9PengayaanRemedial.programRemedial.pelaksanaan}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                  <h4 className="font-bold text-xs text-slate-900">
                    C. Format Rekapitulasi Layanan Pengayaan &amp; Remedial ({input.kelas} · {input.mapel})
                  </h4>
                  <table className="w-full table-fixed text-[11px] border border-slate-300">
                    <thead>
                      <tr className="bg-slate-100">
                        {content.lampiran9PengayaanRemedial.kolomRekap.map((col, idx) => (
                          <th key={idx} className="border border-slate-300 p-1.5 text-left">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 2, 3, 4, 5, 6].map((r) => (
                        <tr key={r}>
                          {content.lampiran9PengayaanRemedial.kolomRekap.map((_, c) => (
                            <td key={c} className="border border-slate-300 p-2 text-center">
                              {c === 0 ? r : '\u00A0'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-auto bg-teal-50/80 border border-teal-200 rounded-xl p-3.5 text-xs text-teal-950 doc-right-align leading-relaxed">
                <span className="font-bold">D. Prosedur Ketuntasan &amp; Koordinasi Wali Murid: </span>
                Murid dengan capaian &lt; 75 mengikuti bimbingan remedial terfokus hingga mencapai KKTP (≥ 75); murid pada rentang 75–79 memperoleh penguatan latihan mandiri; murid ≥ 80 diberikan tantangan pengayaan. Perkembangan hasil tindak lanjut dikomunikasikan berkala kepada orang tua melalui buku penghubung.
              </div>
            </div>
          </div>
          </section>
        )}
      </div>
    </div>
  );
};
