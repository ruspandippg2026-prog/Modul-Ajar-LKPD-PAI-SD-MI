import {
  getDimensiProfilLulusanDetail,
  getSubjectProfile,
  PROFIL_PANCASILA_OPTIONS,
  syncModulePertemuanConsistency,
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

function stripLeadingNumber(text: string): string {
  return String(text || '').trim().replace(/^\d+[\.\)]\s+/, '');
}

function formatBoldLeadHtml(text: string): string {
  const clean = stripLeadingNumber(text);
  const match = clean.match(
    /^((?:Pertemuan|Tahap)\s+\d+[^:]*:\s*(?:[^:]{3,65}:)?|[A-Za-z][^:]{2,55}:)\s+(.+)$/i,
  );
  if (match && !/^https?:/i.test(match[1])) {
    return `<strong>${esc(match[1])}</strong> ${esc(match[2])}`;
  }
  return esc(clean);
}

function ol(items: string[], boldLead = false): string {
  return `<ol style="margin:0;padding-left:16pt;text-align:justify;">${items
    .map(
      (x) =>
        `<li style="margin-bottom:3pt;text-align:justify;">${
          boldLead ? formatBoldLeadHtml(x) : esc(stripLeadingNumber(x))
        }</li>`,
    )
    .join('')}</ol>`;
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

function formatTeacherRoleForWord(mapel: string, jenjang: string): string {
  const cleaned = mapel.trim();
  if (/pendidikan agama islam/i.test(cleaned)) {
    return 'Guru Pendidikan Agama Islam';
  }
  const withoutTrailingParens = cleaned.replace(/\s*\([^)]+\)\s*$/, '').trim();
  return `Guru ${withoutTrailingParens} (${jenjang})`;
}

export interface ExportWordOptions {
  coreOnly?: boolean;
}

export function exportModuleToWord(
  rawInput: ModuleFormInput,
  rawContent: GeneratedModuleContent,
  options?: ExportWordOptions,
): void {
  const { input, content } = syncModulePertemuanConsistency(rawInput, rawContent);
  const semLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const subjectProfile = getSubjectProfile(input.mapel);
  const alokasiDisplay = input.alokasiWaktu;
  const atpList = content.desainPembelajaran.alurTujuanPembelajaran || [];

  const profilList =
    input.profilPancasila && input.profilPancasila.length > 0
      ? input.profilPancasila
      : PROFIL_PANCASILA_OPTIONS;

  const profilPairs: string[][] = [];
  for (let i = 0; i < profilList.length; i += 2) {
    profilPairs.push(profilList.slice(i, i + 2));
  }

  const profilGridHtml = `
    <table style="width:100%;border-collapse:separate;border-spacing:6pt;margin-top:4pt;">
      ${profilPairs
        .map((pair) => {
          const cells = [0, 1]
            .map((colIdx) => {
              const dim = pair[colIdx];
              if (!dim) {
                return `<td style="width:50%;border:none;padding:0;"></td>`;
              }
              const { label, detail } = getDimensiProfilLulusanDetail(dim);
              const desc =
                detail?.deskripsi ||
                'Dimensi penguatan karakter Profil Lulusan dalam pembelajaran Kurikulum Merdeka.';
              return `
                <td style="width:50%;vertical-align:top;padding:0;border:0.75pt solid #cbd5e1;">
                  <div style="background:#f1f5f9;border-bottom:0.5pt solid #cbd5e1;padding:5pt 8pt;font-weight:bold;font-size:10.5pt;color:#0f172a;">
                    ${esc(label)}
                  </div>
                  <div style="padding:6pt 8pt;font-size:10pt;line-height:1.4;text-align:justify;color:#1e293b;">
                    ${esc(desc)}
                  </div>
                </td>`;
            })
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('')}
    </table>`;

  const pertemuanHtml = content.pengalamanBelajar.pertemuanList
    .map(
      (p) => `
      <div style="margin-top:8pt;">
        <div style="background:#ecfdf5;border:0.75pt solid #a7f3d0;border-left:3.5pt solid #065f46;padding:7pt 9pt;margin-bottom:8pt;">
          <p style="margin:0 0 3pt 0;font-weight:bold;color:#065f46;font-size:11pt;text-align:left;">
            Pertemuan Ke-${p.pertemuanKe}: ${esc(p.judulPertemuan)} (${esc(p.alokasiWaktu)})
          </p>
          <p style="margin:0;text-align:justify;font-size:10.5pt;color:#0f172a;">
            <strong>Tujuan Khusus:</strong> ${esc(p.tujuanKhusus)}
          </p>
        </div>
        <table>
          <tr>
            <td style="width:140pt;border:0.75pt solid #64748b;padding:6pt;font-weight:bold;vertical-align:top;">1. Pendahuluan</td>
            <td style="border:0.75pt solid #64748b;padding:6pt;vertical-align:top;text-align:justify;">${ol(p.pendahuluan, true)}</td>
          </tr>
          <tr>
            <td style="border:0.75pt solid #64748b;padding:6pt;font-weight:bold;vertical-align:top;">2. Kegiatan Inti (Deep Learning)</td>
            <td style="border:0.75pt solid #64748b;padding:6pt;vertical-align:top;text-align:justify;">
              <p style="margin:0 0 3pt 0;font-weight:bold;">a. Memahami (Mindful &amp; Meaningful)</p>${ol(p.memahami, true)}
              <p style="margin:6pt 0 3pt 0;font-weight:bold;">b. Mengaplikasikan (Deep &amp; Differentiated)</p>${ol(p.mengaplikasikan, true)}
              <p style="margin:6pt 0 3pt 0;font-weight:bold;">c. Refleksi (Joyful Learning)</p>${ol(p.refleksiInti, true)}
            </td>
          </tr>
          <tr>
            <td style="border:0.75pt solid #64748b;padding:6pt;font-weight:bold;vertical-align:top;">3. Penutup</td>
            <td style="border:0.75pt solid #64748b;padding:6pt;vertical-align:top;text-align:justify;">${ol(p.penutup, true)}</td>
          </tr>
        </table>
      </div>
    `,
    )
    .join('');

  const sectionBarStyle =
    'background:#ecfdf5;padding:5pt 8pt;border-bottom:1.5pt solid #065f46;font-size:11.5pt;font-weight:bold;color:#0f172a;margin:12pt 0 8pt 0;';

  const coreHtml = `
    <p style="text-align:center;font-size:13pt;font-weight:bold;margin:0 0 12pt 0;letter-spacing:0.3pt;">
      MODUL AJAR PEMBELAJARAN (DEEP LEARNING)
    </p>

    <h3 style="${sectionBarStyle}margin-top:0;">A. IDENTITAS MODUL AJAR</h3>
    <table style="border:none;">
      ${[
        ['Satuan Pendidikan', input.schoolName, false],
        ['Mata Pelajaran', formatMapelWithJenjang(input.mapel, input.jenjang), false],
        ['Kelas', input.kelas, false],
        ['Fase', input.fase, false],
        ['Semester', semLabel, false],
        ['Materi Pelajaran / Topik', input.materiPokok, true],
        ['Tahun Pelajaran', input.tahunPelajaran, false],
        ['Alokasi Waktu', alokasiDisplay, false],
        ['Model Pembelajaran', input.modelPembelajaran, false],
        ['Guru Pengampu', input.teacherName, false],
        ['NIP Guru Pengampu', formatNipDisplay(input.teacherNip), false],
      ]
        .map(
          ([k, v, isBold]) => `
        <tr>
          <td style="width:160pt;padding:2.5pt 4pt;border:none;font-weight:bold;vertical-align:top;">${esc(k as string)}</td>
          <td style="width:12pt;padding:2.5pt 2pt;border:none;vertical-align:top;">:</td>
          <td style="padding:2.5pt 4pt;border:none;vertical-align:top;${isBold ? 'font-weight:bold;' : ''}">${esc(v as string)}</td>
        </tr>`,
        )
        .join('')}
    </table>

    <h3 style="${sectionBarStyle}">B. DIMENSI PROFIL LULUSAN</h3>
    ${profilGridHtml}

    <h3 style="${sectionBarStyle}">C. DESAIN PEMBELAJARAN</h3>
    <table>
      <tr><td style="width:155pt;padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">1. Capaian Pembelajaran (CP)</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${esc(input.capaianPembelajaran)}</td></tr>
      <tr><td style="padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">2. Tujuan Pembelajaran (TP)</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${ol(content.desainPembelajaran.tujuanPembelajaran)}</td></tr>
      <tr><td style="padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">3. Alur Tujuan Pembelajaran (ATP)</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${atpList
        .map((atp) => `<p style="margin:0 0 5pt 0;text-align:justify;">${formatBoldLeadHtml(atp)}</p>`)
        .join('')}</td></tr>
      <tr><td style="padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">4. Pemahaman Bermakna</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${esc(content.desainPembelajaran.pemahamanBermakna)}</td></tr>
      <tr><td style="padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">5. Pertanyaan Pemantik</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${ol(content.desainPembelajaran.pertanyaanPemantik)}</td></tr>
      <tr><td style="padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">6. Kemitraan &amp; Lingkungan</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${esc(content.desainPembelajaran.kemitraanPembelajaran)} ${esc(content.desainPembelajaran.lingkunganPembelajaran)}</td></tr>
      <tr><td style="padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">7. Pemanfaatan Digital</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${esc(content.desainPembelajaran.pemanfaatanDigital)}</td></tr>
    </table>

    <h3 style="${sectionBarStyle}">D. PENGALAMAN BELAJAR (${
      content.pengalamanBelajar.pertemuanList.length === 1
        ? 'PERTEMUAN KE-1'
        : `${content.pengalamanBelajar.pertemuanList.length}x PERTEMUAN`
    })</h3>
    ${pertemuanHtml}

    <h3 style="${sectionBarStyle}">E. ASESMEN PEMBELAJARAN</h3>
    <table>
      <tr><td style="width:155pt;padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">1. Asesmen Diagnostik</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${esc(content.asesmenRingkasan.diagnostik)}</td></tr>
      <tr><td style="padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">2. Asesmen Formatif</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${esc(content.asesmenRingkasan.formatif)}</td></tr>
      <tr><td style="padding:6pt;border:0.75pt solid #64748b;font-weight:bold;">3. Asesmen Sumatif</td><td style="padding:6pt;border:0.75pt solid #64748b;text-align:justify;">${esc(content.asesmenRingkasan.sumatif)}</td></tr>
    </table>

    <h3 style="${sectionBarStyle}">F. GLOSARIUM, DAFTAR PUSTAKA &amp; PENGESAHAN</h3>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #64748b;padding:5pt;width:29%;text-align:left;">Istilah</th>
        <th style="border:0.75pt solid #64748b;padding:5pt;text-align:left;">Penjelasan Lengkap</th>
      </tr>
      ${content.lampiran10GlosariumPustaka.glosarium
        .map(
          (g) => `<tr>
            <td style="border:0.75pt solid #64748b;padding:5pt;font-weight:bold;">${esc(g.istilah)}</td>
            <td style="border:0.75pt solid #64748b;padding:5pt;text-align:justify;">${esc(g.penjelasan)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:10pt;margin-bottom:4pt;"><strong>Daftar Pustaka:</strong></p>
    ${ol(content.lampiran10GlosariumPustaka.daftarPustaka)}
    <table border="0" style="margin-top:20pt;border:none;border-collapse:collapse;width:100%;">
      <tr>
        <td style="width:50%;text-align:left;padding-left:20pt;padding-right:10pt;border:none;vertical-align:top;">
          <p style="text-align:left;margin:0;line-height:1.4;">Mengetahui,<br/>Kepala ${esc(input.schoolName)}</p>
        </td>
        <td style="width:50%;text-align:left;padding-left:28pt;border:none;vertical-align:top;">
          <p style="text-align:left;margin:0;line-height:1.4;">${esc(input.kotaTanggal)}<br/>${esc(formatTeacherRoleForWord(input.mapel, input.jenjang))}</p>
        </td>
      </tr>
      <tr>
        <td style="width:50%;text-align:left;padding-left:20pt;border:none;height:62pt;vertical-align:middle;">
          ${
            isSafeImageDataUrl(input.schoolStamp)
              ? (() => {
                  const p = input.signaturePlacements?.schoolStamp;
                  const h = Math.round(56 * ((p?.scale ?? 100) / 100));
                  const ml = Math.round((p?.offsetX ?? 0) * 0.75);
                  const mt = Math.round((p?.offsetY ?? 0) * 0.75);
                  return `<img src="${input.schoolStamp}" alt="Stempel Sekolah" height="${h}" style="height:${h}pt;width:auto;vertical-align:middle;margin-right:8pt;margin-left:${ml}pt;margin-top:${mt}pt;" />`;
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
        </td>
        <td style="width:50%;text-align:left;padding-left:28pt;border:none;height:62pt;vertical-align:middle;">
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
        </td>
      </tr>
      <tr>
        <td style="width:50%;text-align:left;padding-left:20pt;border:none;vertical-align:top;">
          <p style="text-align:left;margin:2pt 0 1pt 0;font-weight:bold;text-decoration:underline;">${esc(input.headmasterName)}</p>
          <p style="text-align:left;margin:0;">${esc(formatNipDisplay(input.headmasterNip))}</p>
        </td>
        <td style="width:50%;text-align:left;padding-left:28pt;border:none;vertical-align:top;">
          <p style="text-align:left;margin:2pt 0 1pt 0;font-weight:bold;text-decoration:underline;">${esc(input.teacherName)}</p>
          <p style="text-align:left;margin:0;">${esc(formatNipDisplay(input.teacherNip))}</p>
        </td>
      </tr>
    </table>`;

  const lampiranHtml = options?.coreOnly
    ? ''
    : `
    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="${sectionBarStyle}margin-top:0;">G. LAMPIRAN PEMBELAJARAN LENGKAP (LAMPIRAN 1 &ndash; 9)</h3>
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
    </div>`;

  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:w="urn:schemas-microsoft-com:office:word"
        xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta charset="utf-8" />
    <title>${options?.coreOnly ? 'Modul Ajar Inti (A-F)' : 'Modul Ajar & LKPD'} ${esc(input.mapel)}</title>
    <style>
      @page { size: A4 portrait; margin: 1.5cm; }
      body { font-family: 'Times New Roman', 'Noto Serif', serif; font-size: 11pt; line-height: 1.45; color: #0f172a; }
      table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      td, th { vertical-align: top; }
      p { margin: 0 0 5pt 0; text-align: justify; }
      .page-break { page-break-before: always; }
    </style>
  </head>
  <body>
    ${coreHtml}
    ${lampiranHtml}
  </body>
  </html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safe = `${input.jenjang}_${input.kelas}_Sem${input.semester}_${input.materiPokok}`
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 60);
  a.href = url;
  a.download = options?.coreOnly ? `Modul_Ajar_Inti_A_F_${safe}.doc` : `Modul_Ajar_LKPD_${safe}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
