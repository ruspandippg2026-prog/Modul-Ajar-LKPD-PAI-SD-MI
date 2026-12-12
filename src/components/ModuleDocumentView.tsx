import React from 'react';
import {
  ArrowUpRight,
  Award,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  ClipboardPen,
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
  getSuggestedAtpList,
} from '../data/paiCurriculum';
import type { GeneratedModuleContent, ModuleFormInput } from '../types/module';
import { PengesahanSignaturesBlock } from './PengesahanSignaturesBlock';

interface ModuleDocumentViewProps {
  input: ModuleFormInput;
  content: GeneratedModuleContent;
  editMode: boolean;
  onToggleEditMode: () => void;
  onOpenInteractiveMedia?: () => void;
}

function formatNipDisplay(nip?: string): string {
  const cleaned = (nip || '').trim();
  if (!cleaned || /^nip\.?\s*-?$/i.test(cleaned) || cleaned === '-') {
    return '-';
  }
  if (/^nip\.?\s+/i.test(cleaned)) {
    return `NIP. ${cleaned.replace(/^nip\.?\s+/i, '')}`;
  }
  return `NIP. ${cleaned}`;
}

export const ModuleDocumentView: React.FC<ModuleDocumentViewProps> = ({
  input,
  content,
  editMode,
  onToggleEditMode,
  onOpenInteractiveMedia,
}) => {
  const semesterLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const subjectProfile = getSubjectProfile(input.mapel);
  const atpList =
    content.desainPembelajaran.alurTujuanPembelajaran &&
    content.desainPembelajaran.alurTujuanPembelajaran.length > 0
      ? content.desainPembelajaran.alurTujuanPembelajaran
      : getSuggestedAtpList(
          input.mapel,
          input.fase,
          input.kelas,
          input.semester,
          input.pertemuanCount,
          input.materiPokok,
        );
  const alokasiDisplay = input.alokasiWaktu.toLowerCase().includes('pertemuan')
    ? input.alokasiWaktu
    : `${input.alokasiWaktu} (${input.pertemuanCount}x Pertemuan)`;

  return (
    <div className="space-y-8">
      {/* Mode Edit Teks Langsung — Identical to reference */}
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

      {/* HEADER DOKUMEN MODUL AJAR */}
      <div
        id="doc-header"
        className="border-b-2 border-emerald-900 pb-8 text-center space-y-3 bg-gradient-to-b from-emerald-50/50 to-transparent p-6 rounded-2xl border border-emerald-100"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-800 to-teal-700 text-amber-300 shadow-lg mb-2">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2
          contentEditable={editMode}
          suppressContentEditableWarning
          className="font-serif-title text-2xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase outline-none focus:bg-emerald-50/80 rounded-lg p-1"
        >
          MODUL AJAR PEMBELAJARAN (DEEP LEARNING)
        </h2>
        <p className="text-sm sm:text-base font-bold text-emerald-800 tracking-wide">
          KURIKULUM MERDEKA - MATA PELAJARAN {input.mapel.toUpperCase()}
        </p>
        <p className="text-xs sm:text-sm text-slate-600 font-medium">
          {input.schoolName} &bull; {semesterLabel} &bull; Tahun Ajaran {input.tahunPelajaran}
        </p>
      </div>

      {/* CONTAINER DOKUMEN UTUH */}
      <div
        id="full-document-container"
        className="modul-doc-sheet space-y-12"
        contentEditable={editMode}
        suppressContentEditableWarning
      >
        {/* SECTION A: IDENTITAS MODUL AJAR — Persis desain referensi */}
        <section id="sec-identitas" className="space-y-6 pt-2 scroll-mt-28">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <h2 className="font-serif-title text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-3">
              <span className="bg-gradient-to-br from-emerald-700 to-teal-800 text-white w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shadow-md">
                A
              </span>
              IDENTITAS MODUL AJAR
            </h2>
          </div>

          <div className="overflow-x-auto shadow-sm rounded-xl border border-slate-200">
            <table className="w-full text-xs sm:text-sm text-left text-slate-700">
              <tbody>
                {[
                  { label: 'Satuan Pendidikan', val: input.schoolName, valueClass: 'font-bold text-slate-900' },
                  {
                    label: 'Kelas / Fase / Semester',
                    val: `${input.kelas} / ${input.fase} / ${semesterLabel}`,
                    valueClass: 'font-bold text-slate-900',
                  },
                  { label: 'Mata Pelajaran', val: input.mapel, valueClass: 'font-bold text-emerald-800' },
                  { label: 'Materi Pelajaran / Topik', val: input.materiPokok, valueClass: 'font-bold text-slate-900' },
                  { label: 'Tahun Ajaran', val: input.tahunPelajaran, valueClass: 'font-bold text-teal-800' },
                  { label: 'Alokasi Waktu', val: alokasiDisplay, valueClass: 'font-medium text-slate-800' },
                  { label: 'Model Pembelajaran', val: input.modelPembelajaran, valueClass: 'font-bold text-slate-900' },
                  { label: 'Guru Pengampu', val: input.teacherName, valueClass: 'font-bold text-slate-900' },
                  {
                    label: 'NIP Guru Pengampu',
                    val: formatNipDisplay(input.teacherNip),
                    valueClass: 'font-bold text-slate-900',
                  },
                ].map((row, i, arr) => (
                  <tr
                    key={row.label}
                    className={`${i % 2 === 0 ? 'bg-slate-50' : 'bg-white'} ${
                      i < arr.length - 1 ? 'border-b border-slate-200' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-500 w-1/3 align-top">
                      {row.label}
                    </td>
                    <td className={`px-5 py-3.5 align-top text-left ${row.valueClass}`}>
                      {row.val}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Dimensi Profil Lulusan — Diperluas & lengkap penjelasannya */}
          <div className="pt-2 space-y-4">
            <h3 className="font-serif-title font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Dimensi Profil Lulusan</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {input.profilPancasila.map((dim, idx) => {
                const { label, detail } = getDimensiProfilLulusanDetail(dim);
                return (
                  <div
                    key={`${dim}-${idx}`}
                    className="p-5 bg-gradient-to-br from-slate-50 to-emerald-50/40 border border-slate-200/80 rounded-2xl flex items-start gap-3.5 shadow-sm"
                  >
                    <span className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="space-y-1.5 flex-1">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">{label}</h4>
                      {detail ? (
                        <>
                          <p className="text-[11px] font-semibold text-emerald-800">
                            Elemen: {detail.elemen}
                          </p>
                          <p className="text-xs text-slate-700 leading-relaxed doc-right-align">
                            {detail.deskripsi}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs text-slate-600 leading-relaxed doc-right-align">
                          Dimensi penguatan karakter Profil Lulusan dalam pembelajaran Kurikulum Merdeka.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <hr className="border-slate-200" />

        {/* SECTION B: DESAIN PEMBELAJARAN */}
        <section id="sec-desain" className="space-y-6 scroll-mt-28">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="font-serif-title text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-3">
              <span className="bg-gradient-to-br from-emerald-700 to-teal-800 text-white w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shadow-md">
                B
              </span>
              DESAIN PEMBELAJARAN
            </h2>
          </div>

          <div className="space-y-5">
            <div className="bg-gradient-to-br from-slate-50 to-teal-50/30 p-5 sm:p-6 rounded-2xl border border-slate-200/80 space-y-4 shadow-sm">
              <div>
                <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-widest block mb-1.5">
                  1. Capaian Pembelajaran (CP)
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align p-1">
                  {input.capaianPembelajaran}
                </p>
              </div>
              <hr className="border-slate-200/80" />
              <div>
                <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-widest block mb-2">
                  2. Tujuan Pembelajaran (TP)
                </span>
                <ol className="list-decimal list-outside ml-5 text-xs sm:text-sm text-slate-700 space-y-2 doc-right-align">
                  {content.desainPembelajaran.tujuanPembelajaran.map((tp, idx) => (
                    <li key={idx} className="doc-right-align">
                      {tp}
                    </li>
                  ))}
                </ol>
              </div>
              <hr className="border-slate-200/80" />
              <div>
                <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-widest block mb-2">
                  3. Alur Tujuan Pembelajaran (ATP)
                </span>
                <ol className="list-decimal list-outside ml-5 text-xs sm:text-sm text-slate-700 space-y-2 doc-right-align">
                  {atpList.map((atp, idx) => (
                    <li key={idx} className="doc-right-align">
                      {atp}
                    </li>
                  ))}
                </ol>
              </div>
              <hr className="border-slate-200/80" />
              <div>
                <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-widest block mb-1.5">
                  4. Pemahaman Bermakna & Pertanyaan Pemantik
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed doc-right-align mb-2">
                  {content.desainPembelajaran.pemahamanBermakna}
                </p>
                <ol className="list-decimal list-outside ml-5 text-xs sm:text-sm text-slate-700 space-y-1 doc-right-align">
                  {content.desainPembelajaran.pertanyaanPemantik.map((q, idx) => (
                    <li key={idx} className="doc-right-align">
                      {q}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-emerald-50/80 to-teal-50/50 p-5 rounded-2xl border border-emerald-100 shadow-sm">
                <span className="text-xs font-extrabold text-emerald-900 uppercase tracking-widest block mb-1">
                  5. Topik Pembelajaran
                </span>
                <p className="text-sm font-bold text-slate-900 mt-1 doc-right-align">{input.materiPokok}</p>
              </div>
              <div className="bg-gradient-to-br from-emerald-50/80 to-teal-50/50 p-5 rounded-2xl border border-emerald-100 shadow-sm">
                <span className="text-xs font-extrabold text-emerald-900 uppercase tracking-widest block mb-1">
                  6. Praktik Pedagogik
                </span>
                <p className="text-xs text-slate-900 font-bold mt-1">
                  Pendekatan: Deep Learning & Berdiferensiasi
                </p>
                <p className="text-xs text-slate-600 mt-0.5 doc-right-align">
                  Model: {input.modelPembelajaran}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <h3 className="font-serif-title font-bold text-xs uppercase tracking-wider mb-1.5 text-emerald-900">
                  7. Kemitraan Pembelajaran
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed doc-right-align">
                  {content.desainPembelajaran.kemitraanPembelajaran}
                </p>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <h3 className="font-serif-title font-bold text-xs uppercase tracking-wider mb-1.5 text-emerald-900">
                  8. Lingkungan Pembelajaran
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed doc-right-align">
                  {content.desainPembelajaran.lingkunganPembelajaran}
                </p>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-serif-title font-bold text-xs uppercase tracking-wider mb-1.5 text-emerald-900">
                    9. Pemanfaatan Digital
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed doc-right-align">
                    {content.desainPembelajaran.pemanfaatanDigital}
                  </p>
                </div>
                {onOpenInteractiveMedia && (
                  <button
                    type="button"
                    onClick={onOpenInteractiveMedia}
                    className="no-print inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer w-full"
                  >
                    <MonitorPlay className="w-3.5 h-3.5 text-amber-300" />
                    <span>Buka Media Pembelajaran Interaktif</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <hr className="border-slate-200" />

        {/* SECTION C: PENGALAMAN BELAJAR (1x, 2x, 3x Pertemuan) */}
        <section id="sec-pengalaman" className="space-y-6 scroll-mt-28">
          <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-title text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-3">
              <span className="bg-gradient-to-br from-emerald-700 to-teal-800 text-white w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shadow-md">
                C
              </span>
              PENGALAMAN BELAJAR ({input.pertemuanCount}x PERTEMUAN)
            </h2>
            <span className="text-xs bg-emerald-100 text-emerald-900 font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border border-emerald-200 shadow-sm">
              <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Berfokus Pada Kata &ldquo;Murid&rdquo;</span>
            </span>
          </div>

          <div className="space-y-10">
            {content.pengalamanBelajar.pertemuanList.map((p) => (
              <div key={p.pertemuanKe} className="space-y-5 avoid-break">
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif-title font-bold text-emerald-950 text-sm sm:text-base">
                      Pertemuan Ke-{p.pertemuanKe}: {p.judulPertemuan}
                    </h3>
                    <p className="text-xs text-slate-700 mt-0.5 doc-right-align">{p.tujuanKhusus}</p>
                  </div>
                  <span className="text-xs font-bold bg-white text-emerald-900 px-3 py-1 rounded-lg border border-emerald-200 tabular-nums">
                    {p.alokasiWaktu}
                  </span>
                </div>

                {/* Timeline Steps */}
                <div className="space-y-6 relative border-l-2 border-emerald-200 ml-4 pl-6">
                  {/* 1. Pendahuluan */}
                  <div className="relative">
                    <span className="absolute -left-[35px] top-0 w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-800 text-white flex items-center justify-center text-xs font-bold shadow-md">
                      1
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">Pendahuluan</h4>
                    <div className="mt-2.5 bg-gradient-to-br from-slate-50 to-emerald-50/30 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs sm:text-sm text-slate-700 shadow-sm doc-right-align">
                      {p.pendahuluan.map((step, i) => (
                        <p key={i} className="doc-right-align">
                          &bull; {step}
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* 2. Kegiatan Inti - Deep Learning */}
                  <div className="relative">
                    <span className="absolute -left-[35px] top-0 w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-800 text-white flex items-center justify-center text-xs font-bold shadow-md">
                      2
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">Kegiatan Inti - Deep Learning</h4>
                    <div className="mt-3 space-y-4">
                      <div className="bg-gradient-to-br from-teal-50/70 to-emerald-50/40 p-4 rounded-2xl border border-teal-100 shadow-sm">
                        <h5 className="font-bold text-teal-950 text-xs sm:text-sm">
                          a. Memahami (Mindful &amp; Meaningful Learning)
                        </h5>
                        <div className="mt-2 text-xs sm:text-sm text-slate-700 space-y-1.5 doc-right-align">
                          {p.memahami.map((item, i) => (
                            <p key={i} className="doc-right-align">
                              &bull; {item}
                            </p>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-emerald-50/70 to-teal-50/40 p-4 rounded-2xl border border-emerald-100 shadow-sm">
                        <h5 className="font-bold text-emerald-950 text-xs sm:text-sm">
                          b. Mengaplikasikan (Deep &amp; Differentiated Learning)
                        </h5>
                        <div className="mt-2 text-xs sm:text-sm text-slate-700 space-y-1.5 doc-right-align">
                          {p.mengaplikasikan.map((item, i) => (
                            <p key={i} className="doc-right-align">
                              &bull; {item}
                            </p>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-purple-50/60 to-indigo-50/40 p-4 rounded-2xl border border-purple-100 shadow-sm">
                        <h5 className="font-bold text-purple-950 text-xs sm:text-sm">
                          c. Refleksi (Joyful Learning)
                        </h5>
                        <div className="mt-2 text-xs sm:text-sm text-slate-700 space-y-1.5 doc-right-align">
                          {p.refleksiInti.map((item, i) => (
                            <p key={i} className="doc-right-align">
                              &bull; {item}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Penutup */}
                  <div className="relative">
                    <span className="absolute -left-[35px] top-0 w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-800 text-white flex items-center justify-center text-xs font-bold shadow-md">
                      3
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">Penutup</h4>
                    <div className="mt-2.5 bg-gradient-to-br from-slate-50 to-emerald-50/30 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs sm:text-sm text-slate-700 shadow-sm doc-right-align">
                      {p.penutup.map((step, i) => (
                        <p key={i} className="doc-right-align">
                          &bull; {step}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <hr className="border-slate-200" />

        {/* SECTION D: ASESMEN PEMBELAJARAN */}
        <section id="sec-asesmen" className="space-y-6 scroll-mt-28">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="font-serif-title text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-3">
              <span className="bg-gradient-to-br from-emerald-700 to-teal-800 text-white w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shadow-md">
                D
              </span>
              ASESMEN PEMBELAJARAN
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="border border-slate-200/80 rounded-2xl p-5 bg-gradient-to-br from-slate-50 to-teal-50/30 shadow-sm">
              <div className="w-7 h-7 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center text-xs font-bold mb-3 shadow-sm">
                1
              </div>
              <h3 className="font-serif-title font-bold text-slate-900 text-sm">Asesmen Diagnostik</h3>
              <p className="text-[11px] text-slate-500 font-medium">Sebelum Pembelajaran</p>
              <p className="text-xs text-slate-600 mt-2.5 leading-relaxed doc-right-align">
                {content.asesmenRingkasan.diagnostik}
              </p>
            </div>

            <div className="border border-slate-200/80 rounded-2xl p-5 bg-gradient-to-br from-slate-50 to-emerald-50/30 shadow-sm">
              <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold mb-3 shadow-sm">
                2
              </div>
              <h3 className="font-serif-title font-bold text-slate-900 text-sm">Asesmen Formatif</h3>
              <p className="text-[11px] text-slate-500 font-medium">Selama Proses Pembelajaran</p>
              <p className="text-xs text-slate-600 mt-2.5 leading-relaxed doc-right-align">
                {content.asesmenRingkasan.formatif}
              </p>
            </div>

            <div className="border border-slate-200/80 rounded-2xl p-5 bg-gradient-to-br from-slate-50 to-amber-50/30 shadow-sm">
              <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold mb-3 shadow-sm">
                3
              </div>
              <h3 className="font-serif-title font-bold text-slate-900 text-sm">Asesmen Sumatif</h3>
              <p className="text-[11px] text-slate-500 font-medium">Akhir Lingkup Materi</p>
              <p className="text-xs text-slate-600 mt-2.5 leading-relaxed doc-right-align">
                {content.asesmenRingkasan.sumatif}
              </p>
            </div>
          </div>
        </section>

        <hr className="border-slate-200" />

        {/* SECTION E: GLOSARIUM, DAFTAR PUSTAKA & PENGESAHAN (Dipindah dari Lampiran 10 ke Modul Ajar Atas) */}
        <section id="sec-glosarium" className="space-y-6 scroll-mt-28">
          <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-title text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-3">
              <span className="bg-gradient-to-br from-emerald-700 to-teal-800 text-white w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shadow-md">
                E
              </span>
              GLOSARIUM, DAFTAR PUSTAKA &amp; PENGESAHAN
            </h2>
            <span className="text-xs bg-slate-100 text-slate-800 font-bold px-3 py-1 rounded-full border border-slate-300 shadow-sm">
              Referensi Resmi
            </span>
          </div>

          <div className="space-y-5">
            <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
              <table className="w-full table-fixed text-xs border-collapse">
                <thead>
                  <tr className="bg-emerald-900 text-white">
                    <th className="p-2.5 w-[26%] border-r border-emerald-800">Istilah</th>
                    <th className="p-2.5 w-[74%]">Penjelasan Lengkap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {content.lampiran10GlosariumPustaka.glosarium.map((g, idx) => (
                    <tr key={idx}>
                      <td className="p-2.5 font-bold text-slate-900 align-top border-r border-slate-200">
                        {g.istilah}
                      </td>
                      <td className="p-2.5 align-top doc-right-align">{g.penjelasan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-2 text-xs sm:text-sm shadow-sm">
              <h3 className="font-serif-title font-bold text-slate-900 flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-emerald-700" />
                <span>Daftar Pustaka</span>
              </h3>
              <ol className="list-decimal list-outside ml-5 space-y-1.5 text-slate-700 doc-right-align">
                {content.lampiran10GlosariumPustaka.daftarPustaka.map((dp, i) => (
                  <li key={i} className="doc-right-align">
                    {dp}
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs text-slate-800 doc-right-align">
              <span className="font-bold text-emerald-950">Catatan Pengesahan Perangkat: </span>
              {content.lampiran10GlosariumPustaka.catatanPengesahan}
            </div>
          </div>

          {/* LEMBAR PENGESAHAN MODUL AJAR (TTD KEPSEK, STEMPEL & TTD GURU MAPEL) */}
          <PengesahanSignaturesBlock input={input} />
        </section>

        <hr className="border-slate-200" />

        {/* SECTION F: 9 LAMPIRAN LENGKAP (Masing-masing penuh 1 halaman A4) */}
        <section id="sec-lampiran" className="modul-page-break space-y-8 scroll-mt-28">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="font-serif-title text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-3">
              <span className="bg-gradient-to-br from-emerald-700 to-teal-800 text-white w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shadow-md">
                F
              </span>
              LAMPIRAN PEMBELAJARAN LENGKAP (LAMPIRAN 1 – 9)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Berisi sembilan instrumen perangkat pembelajaran lengkap yang tertata otomatis, penuh satu halaman per lampiran, dan siap cetak ukuran A4.
            </p>
          </div>

          <div className="space-y-10">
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
                  <span className="text-xs bg-blue-100 text-blue-900 font-extrabold px-3 py-1 rounded-full border border-blue-200 shadow-sm">
                    Kognitif &amp; Non-Kognitif
                  </span>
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
                  <span className="text-xs bg-emerald-100 text-emerald-900 font-extrabold px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                    {input.jenjang === 'MI' ? 'Rubrik Profil Lulusan & PPRA' : 'Rubrik Profil Lulusan'}
                  </span>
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
                  <span className="text-xs bg-teal-100 text-teal-900 font-extrabold px-3 py-1 rounded-full border border-teal-200 shadow-sm">
                    Unjuk Kerja Murid
                  </span>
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
                  <span className="text-xs bg-amber-100 text-amber-900 font-extrabold px-3 py-1 rounded-full border border-amber-200 shadow-sm">
                    Evaluasi Akhir
                  </span>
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
                  <span className="text-xs bg-purple-100 text-purple-900 font-extrabold px-3 py-1 rounded-full border border-purple-200 shadow-sm">
                    Evaluasi Diri
                  </span>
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
                  <span className="text-xs bg-emerald-100 text-emerald-900 font-extrabold px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                    Bahan Ajar Guru &amp; Murid
                  </span>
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
                  <span className="text-xs bg-amber-100 text-amber-900 font-extrabold px-3 py-1 rounded-full border border-amber-200 shadow-sm">
                    Instrumen Kerja Murid
                  </span>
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
                  <span className="text-xs bg-teal-100 text-teal-900 font-extrabold px-3 py-1 rounded-full border border-teal-200 shadow-sm">
                    Tindak Lanjut KKTP
                  </span>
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
      </div>
    </div>
  );
};
