import {
  getDimensiProfilLulusanDetail,
  getSubjectProfile,
  getSuggestedAtpList,
} from '../data/paiCurriculum';
import type { GeneratedModuleContent, ModuleFormInput } from '../types/module';
import { isSafeImageDataUrl } from './imageBackgroundRemover';

function esc(text: string | undefined | null): string {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ol(items: string[]): string {
  return `<ol style="margin:0;padding-left:16pt;text-align:justify;">${items
    .map((x) => `<li style="margin-bottom:3pt;text-align:justify;">${esc(x)}</li>`)
    .join('')}</ol>`;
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

export function exportModuleToWord(input: ModuleFormInput, content: GeneratedModuleContent): void {
  const semLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const subjectProfile = getSubjectProfile(input.mapel);
  const alokasiDisplay = input.alokasiWaktu.toLowerCase().includes('pertemuan')
    ? input.alokasiWaktu
    : `${input.alokasiWaktu} (${input.pertemuanCount}x Pertemuan)`;

  const pertemuanHtml = content.pengalamanBelajar.pertemuanList
    .map(
      (p) => `
      <div style="border:1pt solid #0f766e;padding:8pt;margin-top:10pt;">
        <p style="margin:0 0 6pt 0;font-weight:bold;background:#ecfdf5;padding:4pt 6pt;">
          Pertemuan Ke-${p.pertemuanKe}: ${esc(p.judulPertemuan)} (${esc(p.alokasiWaktu)})
        </p>
        <p style="margin:0 0 6pt 0;text-align:justify;"><strong>Tujuan Khusus:</strong> ${esc(p.tujuanKhusus)}</p>
        <table>
          <tr>
            <td style="width:140pt;border:0.75pt solid #cbd5e1;padding:4pt;font-weight:bold;vertical-align:top;">1. Pendahuluan</td>
            <td style="border:0.75pt solid #cbd5e1;padding:4pt;vertical-align:top;text-align:justify;">${ol(p.pendahuluan)}</td>
          </tr>
          <tr>
            <td style="border:0.75pt solid #cbd5e1;padding:4pt;font-weight:bold;vertical-align:top;">2. Kegiatan Inti (Deep Learning)</td>
            <td style="border:0.75pt solid #cbd5e1;padding:4pt;vertical-align:top;text-align:justify;">
              <p style="margin:0 0 2pt 0;font-weight:bold;">a. Memahami (Mindful & Meaningful)</p>${ol(p.memahami)}
              <p style="margin:4pt 0 2pt 0;font-weight:bold;">b. Mengaplikasikan (Deep & Differentiated)</p>${ol(p.mengaplikasikan)}
              <p style="margin:4pt 0 2pt 0;font-weight:bold;">c. Refleksi (Joyful Learning)</p>${ol(p.refleksiInti)}
            </td>
          </tr>
          <tr>
            <td style="border:0.75pt solid #cbd5e1;padding:4pt;font-weight:bold;vertical-align:top;">3. Penutup</td>
            <td style="border:0.75pt solid #cbd5e1;padding:4pt;vertical-align:top;text-align:justify;">${ol(p.penutup)}</td>
          </tr>
        </table>
      </div>
    `,
    )
    .join('');

  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:w="urn:schemas-microsoft-com:office:word"
        xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta charset="utf-8" />
    <title>Modul Ajar & LKPD ${esc(input.mapel)}</title>
    <style>
      @page { size: A4 portrait; margin: 1.5cm; }
      body { font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.45; color: #0f172a; }
      table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      td, th { vertical-align: top; }
      p { margin: 0 0 5pt 0; text-align: justify; }
      .page-break { page-break-before: always; }
    </style>
  </head>
  <body>
    <div style="text-align:center;border-bottom:2pt solid #065f46;padding-bottom:8pt;margin-bottom:10pt;">
      <p style="text-align:center;font-size:13pt;font-weight:bold;margin:0;">MODUL AJAR PEMBELAJARAN (DEEP LEARNING)</p>
      <p style="text-align:center;font-size:11pt;font-weight:bold;color:#065f46;margin:2pt 0;">KURIKULUM MERDEKA - JENJANG ${esc(input.jenjang)} - ${esc(input.mapel.toUpperCase())}</p>
      <p style="text-align:center;font-size:10pt;margin:0;">${esc(input.schoolName)} &bull; ${esc(semLabel)} &bull; Tahun Pelajaran ${esc(input.tahunPelajaran)}</p>
    </div>

    <h3 style="background:#ecfdf5;padding:4pt 6pt;border-bottom:1pt solid #065f46;">A. IDENTITAS MODUL AJAR</h3>
    <table>
      ${[
        ['Satuan Pendidikan', input.schoolName],
        ['Kelas / Fase / Semester', `${input.kelas} / ${input.fase} / ${semLabel}`],
        ['Mata Pelajaran', input.mapel],
        ['Materi Pelajaran / Topik', input.materiPokok],
        ['Tahun Pelajaran', input.tahunPelajaran],
        ['Alokasi Waktu', alokasiDisplay],
        ['Model Pembelajaran', input.modelPembelajaran],
        ['Guru Pengampu', input.teacherName],
        ['NIP Guru Pengampu', formatNipDisplay(input.teacherNip)],
        [
          'Dimensi Profil Lulusan',
          input.profilPancasila
            .map((dim) => {
              const { label, detail } = getDimensiProfilLulusanDetail(dim);
              return detail ? `${label}: ${detail.deskripsi}` : label;
            })
            .join(' | '),
        ],
      ]
        .map(
          ([k, v]) => `
        <tr>
          <td style="width:165pt;padding:3pt 4pt;border:0.5pt solid #cbd5e1;font-weight:bold;vertical-align:top;">${esc(k)}</td>
          <td style="padding:3pt 4pt;border:0.5pt solid #cbd5e1;vertical-align:top;text-align:justify;">${esc(v)}</td>
        </tr>`,
        )
        .join('')}
    </table>

    <h3 style="background:#ecfdf5;padding:4pt 6pt;border-bottom:1pt solid #065f46;margin-top:10pt;">B. DESAIN PEMBELAJARAN</h3>
    <table>
      <tr><td style="width:165pt;padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">1. Capaian Pembelajaran (CP)</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(input.capaianPembelajaran)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">2. Tujuan Pembelajaran (TP)</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${ol(content.desainPembelajaran.tujuanPembelajaran)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">3. Alur Tujuan Pembelajaran (ATP)</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${ol(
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
            ),
      )}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">4. Pemahaman Bermakna</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.desainPembelajaran.pemahamanBermakna)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">5. Pertanyaan Pemantik</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${ol(content.desainPembelajaran.pertanyaanPemantik)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">6. Kemitraan & Lingkungan</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.desainPembelajaran.kemitraanPembelajaran)} ${esc(content.desainPembelajaran.lingkunganPembelajaran)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">7. Pemanfaatan Digital</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.desainPembelajaran.pemanfaatanDigital)}</td></tr>
    </table>

    <h3 style="background:#ecfdf5;padding:4pt 6pt;border-bottom:1pt solid #065f46;margin-top:10pt;">C. PENGALAMAN BELAJAR (${input.pertemuanCount}x PERTEMUAN)</h3>
    ${pertemuanHtml}

    <h3 style="background:#ecfdf5;padding:4pt 6pt;border-bottom:1pt solid #065f46;margin-top:10pt;">D. ASESMEN PEMBELAJARAN</h3>
    <table>
      <tr><td style="width:165pt;padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">1. Asesmen Diagnostik</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.asesmenRingkasan.diagnostik)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">2. Asesmen Formatif</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.asesmenRingkasan.formatif)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">3. Asesmen Sumatif</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.asesmenRingkasan.sumatif)}</td></tr>
    </table>

    <h3 style="background:#ecfdf5;padding:4pt 6pt;border-bottom:1pt solid #065f46;margin-top:10pt;">E. GLOSARIUM, DAFTAR PUSTAKA & PENGESAHAN</h3>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:28%;">Istilah</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Penjelasan Lengkap</th>
      </tr>
      ${content.lampiran10GlosariumPustaka.glosarium
        .map(
          (g) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;font-weight:bold;">${esc(g.istilah)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(g.penjelasan)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:8pt;"><strong>Daftar Pustaka:</strong></p>${ol(content.lampiran10GlosariumPustaka.daftarPustaka)}
    <p style="margin-top:8pt;">${esc(content.lampiran10GlosariumPustaka.catatanPengesahan)}</p>
    <table style="margin-top:14pt;">
      <tr>
        <td style="width:50%;text-align:center;">
          <p style="text-align:center;">Mengetahui,<br/>Kepala ${esc(input.schoolName)}</p>
          <div style="height:66pt;text-align:center;margin:4pt 0;">
            ${
              isSafeImageDataUrl(input.schoolStamp)
                ? (() => {
                    const p = input.signaturePlacements?.schoolStamp;
                    const h = Math.round(56 * ((p?.scale ?? 100) / 100));
                    const ml = Math.round((p?.offsetX ?? 0) * 0.75);
                    const mt = Math.round((p?.offsetY ?? 0) * 0.75);
                    return `<img src="${input.schoolStamp}" alt="Stempel Sekolah" height="${h}" style="height:${h}pt;width:auto;vertical-align:middle;margin-right:4pt;margin-left:${ml}pt;margin-top:${mt}pt;" />`;
                  })()
                : ''
            }
            ${
              isSafeImageDataUrl(input.headmasterSignature)
                ? (() => {
                    const p = input.signaturePlacements?.headmasterSignature;
                    const h = Math.round(54 * ((p?.scale ?? 100) / 100));
                    const ml = Math.round((p?.offsetX ?? 0) * 0.75);
                    const mt = Math.round((p?.offsetY ?? 0) * 0.75);
                    return `<img src="${input.headmasterSignature}" alt="TTD Kepsek" height="${h}" style="height:${h}pt;width:auto;vertical-align:middle;margin-left:${ml}pt;margin-top:${mt}pt;" />`;
                  })()
                : ''
            }
          </div>
          <p style="text-align:center;margin-top:4pt;font-weight:bold;text-decoration:underline;">${esc(input.headmasterName)}</p>
          <p style="text-align:center;">${esc(formatNipDisplay(input.headmasterNip))}</p>
        </td>
        <td style="width:50%;text-align:center;">
          <p style="text-align:center;">${esc(input.kotaTanggal)}<br/>Guru Mata Pelajaran</p>
          <div style="height:66pt;text-align:center;margin:4pt 0;">
            ${
              isSafeImageDataUrl(input.teacherSignature)
                ? (() => {
                    const p = input.signaturePlacements?.teacherSignature;
                    const h = Math.round(56 * ((p?.scale ?? 100) / 100));
                    const ml = Math.round((p?.offsetX ?? 0) * 0.75);
                    const mt = Math.round((p?.offsetY ?? 0) * 0.75);
                    return `<img src="${input.teacherSignature}" alt="TTD Guru Mapel" height="${h}" style="height:${h}pt;width:auto;vertical-align:middle;margin-left:${ml}pt;margin-top:${mt}pt;" />`;
                  })()
                : ''
            }
          </div>
          <p style="text-align:center;margin-top:4pt;font-weight:bold;text-decoration:underline;">${esc(input.teacherName)}</p>
          <p style="text-align:center;">${esc(formatNipDisplay(input.teacherNip))}</p>
        </td>
      </tr>
    </table>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 1. INSTRUMEN ASESMEN DIAGNOSTIK (AWAL PEMBELAJARAN)</h3>
    <p>${esc(content.lampiran1Diagnostik.pengantar)}</p>
    <p style="margin-top:6pt;"><strong>A. Daftar Pertanyaan Diagnostik Non-Kognitif (Kesiapan &amp; Minat Murid):</strong></p>${ol(content.lampiran1Diagnostik.instrumenNonKognitif)}
    <p style="margin-top:6pt;"><strong>B. Daftar Pertanyaan Diagnostik Kognitif (Pemetaan Awal Materi):</strong></p>${ol(content.lampiran1Diagnostik.instrumenKognitif)}
    <p style="margin-top:8pt;"><strong>C. Format Pemetaan Kesiapan Belajar Murid (${esc(input.kelas)} &middot; ${esc(input.mapel)}):</strong></p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:28pt;">No</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:26%;">Nama Murid</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:24%;">Gaya Belajar / Minat</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:24%;">Pemahaman Awal</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Kelompok (A / B / C)</th>
      </tr>
      ${[1, 2, 3, 4]
        .map(
          (num) => `<tr>
            <td style="border:0.75pt solid #475569;padding:5pt;text-align:center;">${num}</td>
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
          </tr>`,
        )
        .join('')}
    </table>
    <div style="background:#ecfdf5;border:0.75pt solid #6ee7b7;padding:6pt;margin-top:8pt;">
      <p style="margin:0;"><strong>D. Tindak Lanjut Hasil Pemetaan &amp; Diferensiasi Guru:</strong> ${esc(content.lampiran1Diagnostik.tindakLanjutPemetaan)}</p>
    </div>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 2. PENILAIAN NON-TES (OBSERVASI SIKAP &amp; KARAKTER)</h3>
    <p>${esc(content.lampiran2PenilaianSikap.pengantar)}</p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:15%;">Aspek Sikap</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:21%;">Indikator</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Sangat Baik (4)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Baik (3)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Cukup (2)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Bimbingan (1)</th>
      </tr>
      ${content.lampiran2PenilaianSikap.aspekSikap
        .map(
          (r) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;font-weight:bold;">${esc(r.aspek)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.indikator)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.skor4)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.skor3)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.skor2)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.skor1)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:8pt;"><strong>Lembar Pencatatan Observasi Sikap Murid (${esc(input.kelas)} &middot; Semester ${esc(input.semester)}):</strong></p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:28pt;">No</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:24%;">Nama Murid</th>
        ${content.lampiran2PenilaianSikap.aspekSikap
          .map((_, idx) => `<th style="border:0.75pt solid #475569;padding:4pt;">Aspek ${idx + 1}</th>`)
          .join('')}
        <th style="border:0.75pt solid #475569;padding:4pt;width:11%;">Nilai</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:21%;">Catatan Pembinaan</th>
      </tr>
      ${[1, 2, 3, 4, 5, 6]
        .map(
          (num) => `<tr>
            <td style="border:0.75pt solid #475569;padding:5pt;text-align:center;">${num}</td>
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
            ${content.lampiran2PenilaianSikap.aspekSikap
              .map(() => `<td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>`)
              .join('')}
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
          </tr>`,
        )
        .join('')}
    </table>
    <div style="border:0.75pt solid #cbd5e1;padding:6pt;margin-top:8pt;background:#f8fafc;">
      <p style="margin:0;"><strong>Keterangan Jurnal Guru &amp; Predikat Sikap:</strong> ${esc(content.lampiran2PenilaianSikap.jurnalObservasiKeterangan)}</p>
    </div>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">${esc(subjectProfile.lampiran3Heading.toUpperCase())}</h3>
    <p>${esc(content.lampiran3AsesmenFormatif.pengantar)}</p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:20%;">Kriteria Penilaian</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Sangat Baik (4)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Baik (3)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Cukup (2)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Perlu Bimbingan (1)</th>
      </tr>
      ${content.lampiran3AsesmenFormatif.rubrikPraktik
        .map(
          (r) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;font-weight:bold;">${esc(r.kriteria)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.sangatBaik)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.baik)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.cukup)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(r.perluBimbingan)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:8pt;"><strong>${esc(subjectProfile.lampiran3ChecklistTitle)} (${esc(input.kelas)} &middot; Semester ${esc(input.semester)}):</strong></p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:28pt;">No</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:25%;">Nama Murid</th>
        ${content.lampiran3AsesmenFormatif.rubrikPraktik
          .map((_, idx) => `<th style="border:0.75pt solid #475569;padding:4pt;">Kriteria ${idx + 1}</th>`)
          .join('')}
        <th style="border:0.75pt solid #475569;padding:4pt;width:12%;">Nilai Akhir</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:14%;">Ket. Tuntas</th>
      </tr>
      ${[1, 2, 3, 4, 5, 6]
        .map(
          (num) => `<tr>
            <td style="border:0.75pt solid #475569;padding:5pt;text-align:center;">${num}</td>
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
            ${content.lampiran3AsesmenFormatif.rubrikPraktik
              .map(() => `<td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>`)
              .join('')}
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
            <td style="border:0.75pt solid #475569;padding:5pt;">&nbsp;</td>
          </tr>`,
        )
        .join('')}
    </table>
    <div style="background:#f0fdfa;border:0.75pt solid #5eead4;padding:6pt;margin-top:8pt;">
      <p style="margin:0;"><strong>Panduan Penskoran Formatif &amp; Umpan Balik:</strong> ${esc(content.lampiran3AsesmenFormatif.panduanPenilaianHarian)}</p>
    </div>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 4. ASESMEN SUMATIF (KISI-KISI, SOAL &amp; PENSKORAN)</h3>
    <p>${esc(content.lampiran4AsesmenSumatif.pengantar)}</p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:30pt;">No</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Indikator Soal</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:95pt;">Level Kognitif</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:110pt;">Bentuk &amp; Nomor Soal</th>
      </tr>
      ${content.lampiran4AsesmenSumatif.kisiKisi
        .map(
          (k) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:center;font-weight:bold;">${k.no}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(k.indikator)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(k.levelKognitif)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(k.bentukSoal)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:7pt;"><strong>A. Soal Pilihan Ganda &amp; Kunci Jawaban:</strong></p>
    ${content.lampiran4AsesmenSumatif.soalPilihanGanda
      .map(
        (q) => `<p style="margin-bottom:4pt;"><strong>${q.nomor}. ${esc(q.pertanyaan)}</strong><br/>&nbsp;&nbsp;&nbsp;${q.pilihan.map((o) => esc(o)).join(' &middot; ')} <strong>(Kunci: ${esc(q.kunciJawaban)})</strong></p>`,
      )
      .join('')}
    <p style="margin-top:7pt;"><strong>B. Soal Uraian HOTS &amp; Pedoman Jawaban:</strong></p>
    ${content.lampiran4AsesmenSumatif.soalUraian
      .map(
        (u) => `<p style="margin-bottom:4pt;"><strong>${u.nomor}. ${esc(u.pertanyaan)} (Skor Maks: ${u.skorMaks})</strong><br/>&nbsp;&nbsp;&nbsp;<em>Pedoman:</em> ${esc(u.pedomanJawaban)}</p>`,
      )
      .join('')}
    <div style="background:#fffbeb;border:0.75pt solid #fcd34d;padding:6pt;margin-top:8pt;">
      <p style="margin:0;"><strong>Rumus Pengolahan Nilai Akhir &amp; KKTP:</strong> ${esc(content.lampiran4AsesmenSumatif.rumusNilaiAkhir)}</p>
    </div>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 5. LEMBAR REFLEKSI &amp; UMPAN BALIK PESERTA DIDIK</h3>
    <p>${esc(content.lampiran5Refleksi.pengantar)}</p>
    <p style="margin-top:6pt;"><strong>A. Pertanyaan Refleksi Murid (Diisi Setelah Pembelajaran):</strong></p>
    <ol style="margin:0;padding-left:16pt;text-align:justify;">
      ${content.lampiran5Refleksi.refleksiPesertaDidik
        .map(
          (r) => `<li style="margin-bottom:4pt;text-align:justify;">${esc(r)}<div style="border-bottom:0.75pt dotted #94a3b8;height:13pt;margin-top:2pt;"></div></li>`,
        )
        .join('')}
    </ol>
    <p style="margin-top:7pt;"><strong>B. Refleksi Guru Pengampu (Evaluasi Pelaksanaan Pembelajaran):</strong></p>${ol(content.lampiran5Refleksi.refleksiPendidik)}
    <p style="margin-top:7pt;"><strong>C. Lembar Umpan Balik Antarteman (Peer Feedback Kelompok):</strong></p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:28pt;">No</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Pernyataan Sikap &amp; Kerja Sama Teman</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:10%;text-align:center;">Ya</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:12%;text-align:center;">Cukup</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:16%;text-align:center;">Perlu Dibina</th>
      </tr>
      ${content.lampiran5Refleksi.lembarUmpanBalikTeman
        .map(
          (u, idx) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:center;">${idx + 1}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(u)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:center;">[ &nbsp; ]</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:center;">[ &nbsp; ]</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:center;">[ &nbsp; ]</td>
          </tr>`,
        )
        .join('')}
    </table>
    <div style="background:#faf5ff;border:0.75pt solid #d8b4fe;padding:6pt;margin-top:8pt;">
      <p style="margin:0;"><strong>Catatan Rencana Perbaikan Guru:</strong> Guru merangkum temuan refleksi murid dan pengamatan diri sebagai dasar penyesuaian metode, media, serta pengelompokan belajar pada pertemuan ${esc(input.mapel)} berikutnya.</p>
    </div>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">${esc(subjectProfile.lampiran6Heading.toUpperCase())}</h3>
    <p style="font-weight:bold;font-size:11.5pt;text-align:center;">${esc(content.lampiran6MateriLengkap.judulMateri)}</p>
    <div style="border:1pt solid #065f46;padding:7pt;background:#f8fafc;margin:6pt 0;">
      <p style="font-weight:bold;margin-bottom:3pt;">${esc(subjectProfile.lampiran6DalilBoxLabel)} (${esc(content.lampiran6MateriLengkap.dalilNaqli.sumber)})</p>
      <p style="text-align:right;font-size:14pt;direction:rtl;margin-bottom:3pt;">${esc(content.lampiran6MateriLengkap.dalilNaqli.teksArab)}</p>
      <p style="font-style:italic;margin-bottom:3pt;">${esc(content.lampiran6MateriLengkap.dalilNaqli.transliterasi)}</p>
      <p style="margin:0;"><strong>Artinya:</strong> &ldquo;${esc(content.lampiran6MateriLengkap.dalilNaqli.terjemahan)}&rdquo;</p>
    </div>
    <p><strong>A. Uraian Materi Pokok:</strong></p>
    ${content.lampiran6MateriLengkap.uraianMendalam.map((p) => `<p>${esc(p)}</p>`).join('')}
    <table style="margin-top:6pt;">
      <tr>
        <td style="width:50%;border:0.75pt solid #cbd5e1;padding:6pt;vertical-align:top;">
          <p style="font-weight:bold;margin-bottom:4pt;">${esc(subjectProfile.lampiran6KonsepHeading)}</p>
          ${ol(content.lampiran6MateriLengkap.tajwidAtauKonsepKunci)}
        </td>
        <td style="width:50%;border:0.75pt solid #cbd5e1;padding:6pt;vertical-align:top;">
          <p style="font-weight:bold;margin-bottom:4pt;">${esc(subjectProfile.lampiran6ImplementasiHeading)}</p>
          ${ol(content.lampiran6MateriLengkap.implementasiKehidupan)}
        </td>
      </tr>
    </table>
    <div style="background:#ecfdf5;border:0.75pt solid #6ee7b7;padding:6pt;margin-top:8pt;">
      <p style="margin:0;"><strong>Intisari Pembelajaran:</strong> Penguasaan materi &ldquo;${esc(input.materiPokok)}&rdquo; (${esc(input.mapel)}) tidak berhenti pada hafalan di kelas, melainkan diamalkan secara konsisten dalam ibadah, adab berbicara, dan kepedulian antarsesama.</p>
    </div>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 7. MEDIA PEMBELAJARAN DIGITAL &amp; TAUTAN RELEVAN</h3>
    <p>${esc(content.lampiran7MediaDigital.pengantar)}</p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:24%;">Nama Media / Platform</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:16%;">Jenis Media</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:38%;">Kegunaan Dalam Pembelajaran</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:22%;">Sumber / Tautan</th>
      </tr>
      ${content.lampiran7MediaDigital.daftarMedia
        .map(
          (m) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;font-weight:bold;">${esc(m.namaMedia)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(m.jenis)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;text-align:justify;">${esc(m.kegunaanDalamKelas)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;word-wrap:break-word;">${esc(m.tautanAtauSumber)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:8pt;"><strong>B. Skenario Langkah Penggunaan Media Dalam Kelas (Alur TPACK):</strong></p>
    <ol style="margin:0;padding-left:16pt;text-align:justify;">
      <li style="margin-bottom:3pt;text-align:justify;"><strong>Tahap Pendahuluan &amp; Apersepsi:</strong> Guru menayangkan slide/audio pengantar terkait &ldquo;${esc(input.materiPokok)}&rdquo; selama 5&ndash;7 menit untuk memusatkan perhatian murid, membangun rasa ingin tahu, dan mencontohkan pelafalan awal yang benar.</li>
      <li style="margin-bottom:3pt;text-align:justify;"><strong>Tahap Inti Eksplorasi &amp; Interaktif:</strong> Murid secara berkelompok menggunakan kartu flash digital/cetak dan rujukan teks resmi ${esc(input.mapel)} untuk membedah konsep kunci, melatih bacaan berharakat, serta mengerjakan simulasi kasus di kelas.</li>
      <li style="margin-bottom:3pt;text-align:justify;"><strong>Tahap Penutup &amp; Evaluasi Gamifikasi:</strong> Guru memandu kuis interaktif singkat melalui media pembelajaran terintegrasi guna mengecek ketercapaian materi secara menyenangkan sebelum penugasan pembiasaan di rumah.</li>
    </ol>
    <div style="border:0.75pt solid #cbd5e1;padding:6pt;margin-top:8pt;background:#f8fafc;">
      <p style="margin:0 0 4pt 0;"><strong>C. Panduan Pemanfaatan Teknologi Secara Aman, Mendidik &amp; Cadangan Luring:</strong></p>
      <p style="margin:0 0 6pt 0;">${esc(content.lampiran7MediaDigital.panduanPemanfaatanAman)}</p>
      <table>
        <tr>
          <td style="width:33%;border:0.5pt solid #cbd5e1;padding:4pt;"><strong>Pendampingan Aktif:</strong> Semua tautan dan tayangan diputar di bawah kendali guru tanpa iklan bebas.</td>
          <td style="width:33%;border:0.5pt solid #cbd5e1;padding:4pt;"><strong>Keseimbangan Layar:</strong> Maksimal 20&ndash;30% durasi JP; selebihnya diskusi lisan, praktik langsung, dan menulis manual.</td>
          <td style="width:34%;border:0.5pt solid #cbd5e1;padding:4pt;"><strong>Rencana Cadangan Luring:</strong> Tersedia kartu kata/konsep cetak dan LKPD fisik bila listrik atau internet terkendala.</td>
        </tr>
      </table>
    </div>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#fef3c7;padding:5pt;border-bottom:1.5pt solid #b45309;">LAMPIRAN 8. LEMBAR KERJA PESERTA DIDIK (LKPD) TERSTRUKTUR &amp; RUBRIK</h3>
    <p style="font-weight:bold;text-align:center;font-size:11.5pt;">${esc(content.lampiran8Lkpd.judulLkpd)}</p>
    <p>${esc(content.lampiran8Lkpd.pengantar)}</p>
    <table style="margin-bottom:6pt;">
      <tr>
        <td style="width:110pt;border:0.75pt solid #475569;padding:4pt;font-weight:bold;background:#f8fafc;">Nama / Kelompok</td>
        <td style="border:0.75pt solid #475569;padding:4pt;">............................................</td>
        <td style="width:85pt;border:0.75pt solid #475569;padding:4pt;font-weight:bold;background:#f8fafc;">Kelas / Sem</td>
        <td style="width:95pt;border:0.75pt solid #475569;padding:4pt;">${esc(input.kelas)} / Sem ${esc(input.semester)}</td>
      </tr>
    </table>
    <p><strong>Petunjuk Pengerjaan:</strong></p>${ol(content.lampiran8Lkpd.petunjukBelajar)}
    ${content.lampiran8Lkpd.tugasPerPertemuan
      .map(
        (t) => `<div style="border:0.75pt solid #64748b;padding:6pt;margin-top:6pt;">
          <p style="font-weight:bold;margin-bottom:3pt;">Aktivitas ${t.nomor}: ${esc(t.judulAktivitas)}</p>
          <p style="margin-bottom:4pt;">${esc(t.instruksi)}</p>
          ${ol(t.daftarSoal)}
          <div style="border:0.75pt dashed #94a3b8;padding:6pt;margin-top:5pt;">
            <p style="font-style:italic;margin:0;">${esc(t.catatanJawaban)}</p>
            ${
              content.lampiran8Lkpd.tugasPerPertemuan.length === 1
                ? `<div style="border-bottom:0.75pt dotted #94a3b8;height:16pt;"></div>
                   <div style="border-bottom:0.75pt dotted #94a3b8;height:16pt;"></div>
                   <div style="border-bottom:0.75pt dotted #94a3b8;height:16pt;"></div>
                   <div style="border-bottom:0.75pt dotted #94a3b8;height:16pt;"></div>`
                : `<div style="height:18pt;"></div>`
            }
          </div>
        </div>`,
      )
      .join('')}
    <div style="background:#fffbeb;border:0.75pt solid #fcd34d;padding:6pt;margin-top:8pt;">
      <p style="margin:0;"><strong>Rubrik Penilaian LKPD:</strong> ${esc(content.lampiran8Lkpd.rubrikPenilaianLkpd)}</p>
    </div>
    <table style="margin-top:6pt;">
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;">Skor Ketepatan Isi (40%)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Skor Kerapian Karya (30%)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Skor Kolaborasi (30%)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Nilai Akhir &amp; Paraf Guru</th>
      </tr>
      <tr>
        <td style="border:0.75pt solid #475569;padding:10pt;text-align:center;">&nbsp;</td>
        <td style="border:0.75pt solid #475569;padding:10pt;text-align:center;">&nbsp;</td>
        <td style="border:0.75pt solid #475569;padding:10pt;text-align:center;">&nbsp;</td>
        <td style="border:0.75pt solid #475569;padding:10pt;text-align:center;">&nbsp;</td>
      </tr>
    </table>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 9. PROGRAM PENGAYAAN &amp; REMEDIAL BERKELANJUTAN</h3>
    <p>${esc(content.lampiran9PengayaanRemedial.pengantar)}</p>
    <table style="margin-top:4pt;">
      <tr>
        <td style="width:50%;border:0.75pt solid #cbd5e1;padding:6pt;vertical-align:top;">
          <p style="font-weight:bold;color:#065f46;border-bottom:0.5pt solid #cbd5e1;padding-bottom:3pt;">A. Program Pengayaan</p>
          <p><strong>Sasaran:</strong> ${esc(content.lampiran9PengayaanRemedial.programPengayaan.sasaran)}</p>
          <p><strong>Tujuan:</strong> ${esc(content.lampiran9PengayaanRemedial.programPengayaan.tujuan)}</p>
          ${ol(content.lampiran9PengayaanRemedial.programPengayaan.kegiatan)}
          <p style="margin-top:4pt;">${esc(content.lampiran9PengayaanRemedial.programPengayaan.pelaksanaan)}</p>
        </td>
        <td style="width:50%;border:0.75pt solid #cbd5e1;padding:6pt;vertical-align:top;">
          <p style="font-weight:bold;color:#92400e;border-bottom:0.5pt solid #cbd5e1;padding-bottom:3pt;">B. Program Remedial</p>
          <p><strong>Sasaran:</strong> ${esc(content.lampiran9PengayaanRemedial.programRemedial.sasaran)}</p>
          <p><strong>Tujuan:</strong> ${esc(content.lampiran9PengayaanRemedial.programRemedial.tujuan)}</p>
          ${ol(content.lampiran9PengayaanRemedial.programRemedial.kegiatan)}
          <p style="margin-top:4pt;">${esc(content.lampiran9PengayaanRemedial.programRemedial.pelaksanaan)}</p>
        </td>
      </tr>
    </table>
    <p style="margin-top:8pt;"><strong>C. Format Rekapitulasi Layanan Pengayaan &amp; Remedial (${esc(input.kelas)} &middot; ${esc(input.mapel)}):</strong></p>
    <table>
      <tr style="background:#f1f5f9;">
        ${content.lampiran9PengayaanRemedial.kolomRekap
          .map((col) => `<th style="border:0.75pt solid #475569;padding:4pt;text-align:left;">${esc(col)}</th>`)
          .join('')}
      </tr>
      ${[1, 2, 3, 4, 5, 6]
        .map(
          (r) => `<tr>
            ${content.lampiran9PengayaanRemedial.kolomRekap
              .map(
                (_, c) =>
                  `<td style="border:0.75pt solid #475569;padding:5pt;text-align:center;">${c === 0 ? r : '&nbsp;'}</td>`,
              )
              .join('')}
          </tr>`,
        )
        .join('')}
    </table>
    <div style="background:#f0fdfa;border:0.75pt solid #5eead4;padding:6pt;margin-top:8pt;">
      <p style="margin:0;"><strong>D. Prosedur Ketuntasan &amp; Koordinasi Wali Murid:</strong> Murid dengan capaian &lt; 75 mengikuti bimbingan remedial terfokus hingga mencapai KKTP (&ge; 75); murid pada rentang 75&ndash;79 memperoleh penguatan latihan mandiri; murid &ge; 80 diberikan tantangan pengayaan. Perkembangan hasil tindak lanjut dikomunikasikan berkala kepada orang tua melalui buku penghubung.</p>
    </div>
  </body>
  </html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safe = `${input.jenjang}_${input.kelas}_Sem${input.semester}_${input.materiPokok}`
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 60);
  a.href = url;
  a.download = `Modul_Ajar_LKPD_${safe}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
