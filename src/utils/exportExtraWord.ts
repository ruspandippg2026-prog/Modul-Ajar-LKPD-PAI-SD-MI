import type {
  BankSoalData,
  ClassAttendanceState,
  KktpData,
  ModuleFormInput,
} from '../types/module';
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

function formatNip(nip?: string): string {
  const cleaned = (nip || '').trim();
  if (!cleaned || /^nip\.?\s*-?$/i.test(cleaned) || cleaned === '-') return '-';
  if (/^nip\.?\s+/i.test(cleaned)) return `NIP. ${cleaned.replace(/^nip\.?\s+/i, '')}`;
  return `NIP. ${cleaned}`;
}

function triggerWordDownload(html: string, filename: string): void {
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function signatureTable(input: ModuleFormInput): string {
  const sp = input.signaturePlacements;
  const stampH = Math.round(54 * ((sp?.schoolStamp?.scale ?? 100) / 100));
  const stampMl = Math.round((sp?.schoolStamp?.offsetX ?? 0) * 0.75);
  const stampMt = Math.round((sp?.schoolStamp?.offsetY ?? 0) * 0.75);

  const kepsekH = Math.round(54 * ((sp?.headmasterSignature?.scale ?? 100) / 100));
  const kepsekMl = Math.round((sp?.headmasterSignature?.offsetX ?? 0) * 0.75);
  const kepsekMt = Math.round((sp?.headmasterSignature?.offsetY ?? 0) * 0.75);

  const teacherH = Math.round(54 * ((sp?.teacherSignature?.scale ?? 100) / 100));
  const teacherMl = Math.round((sp?.teacherSignature?.offsetX ?? 0) * 0.75);
  const teacherMt = Math.round((sp?.teacherSignature?.offsetY ?? 0) * 0.75);

  const stampHtml = isSafeImageDataUrl(input.schoolStamp)
    ? `<img src="${input.schoolStamp}" alt="Stempel Sekolah" height="${stampH}" style="height:${stampH}pt;width:auto;vertical-align:middle;margin-right:4pt;margin-left:${stampMl}pt;margin-top:${stampMt}pt;" />`
    : '';
  const kepsekHtml = isSafeImageDataUrl(input.headmasterSignature)
    ? `<img src="${input.headmasterSignature}" alt="TTD Kepsek" height="${kepsekH}" style="height:${kepsekH}pt;width:auto;vertical-align:middle;margin-left:${kepsekMl}pt;margin-top:${kepsekMt}pt;" />`
    : '';
  const teacherHtml = isSafeImageDataUrl(input.teacherSignature)
    ? `<img src="${input.teacherSignature}" alt="TTD Guru Mapel" height="${teacherH}" style="height:${teacherH}pt;width:auto;vertical-align:middle;margin-left:${teacherMl}pt;margin-top:${teacherMt}pt;" />`
    : '';

  return `
    <table style="margin-top:18pt;width:100%;border-collapse:collapse;border:none;">
      <tr>
        <td style="width:50%;text-align:center;vertical-align:top;border:none;">
          <p style="text-align:center;">Mengetahui,<br/>Kepala ${esc(input.schoolName)}</p>
          <div style="height:64pt;text-align:center;margin:4pt 0;">${stampHtml}${kepsekHtml}</div>
          <p style="text-align:center;margin-top:4pt;font-weight:bold;text-decoration:underline;">${esc(input.headmasterName)}</p>
          <p style="text-align:center;">${esc(formatNip(input.headmasterNip))}</p>
        </td>
        <td style="width:50%;text-align:center;vertical-align:top;border:none;">
          <p style="text-align:center;">${esc(input.kotaTanggal)}<br/>Guru Mata Pelajaran</p>
          <div style="height:64pt;text-align:center;margin:4pt 0;">${teacherHtml}</div>
          <p style="text-align:center;margin-top:4pt;font-weight:bold;text-decoration:underline;">${esc(input.teacherName)}</p>
          <p style="text-align:center;">${esc(formatNip(input.teacherNip))}</p>
        </td>
      </tr>
    </table>
  `;
}

export function exportKktpToWord(input: ModuleFormInput, kktp: KktpData): void {
  const semLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
  <head>
    <meta charset="utf-8" />
    <title>KKTP - ${esc(input.materiPokok)}</title>
    <style>
      @page { size: A4 portrait; margin: 1.5cm; }
      body { font-family: 'Times New Roman', serif; font-size: 10.5pt; line-height: 1.4; color: #0f172a; }
      table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      th, td { border: 0.75pt solid #475569; padding: 4pt; vertical-align: top; }
      p { margin: 0 0 5pt 0; text-align: justify; }
    </style>
  </head>
  <body>
    <h2 style="text-align:center;margin:0 0 4pt 0;">KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)</h2>
    <p style="text-align:center;font-weight:bold;color:#065f46;margin-bottom:10pt;">${esc(input.schoolName)} &bull; ${esc(input.mapel)} &bull; ${esc(input.kelas)} (${esc(semLabel)})</p>
    <table style="margin-bottom:10pt;">
      <tr><td style="width:150pt;font-weight:bold;">Materi Pelajaran</td><td>${esc(input.materiPokok)}</td></tr>
      <tr><td style="font-weight:bold;">Tahun Ajaran</td><td>${esc(input.tahunPelajaran)}</td></tr>
      <tr><td style="font-weight:bold;">Batas Ketuntasan Minimal</td><td>Skor ${kktp.kkmAtauBatasTuntas} (Kategori Cakap)</td></tr>
    </table>
    <p>${esc(kktp.deskripsiKriteriaUmum)}</p>

    <h3 style="margin:10pt 0 4pt 0;">A. Rubrik Ketercapaian Tujuan Pembelajaran</h3>
    <table>
      <tr style="background:#ecfdf5;">
        <th style="width:28pt;">No</th>
        <th style="width:22%;">Tujuan Pembelajaran & Indikator</th>
        <th>Baru Berkembang (0–40%)</th>
        <th>Layak (41–74%)</th>
        <th>Cakap / Tuntas (75–85%)</th>
        <th>Mahir (86–100%)</th>
      </tr>
      ${kktp.daftarKktp
        .map(
          (row) => `<tr>
            <td style="text-align:center;">${row.no}</td>
            <td style="text-align:justify;"><strong>TP:</strong> ${esc(row.tujuanPembelajaran)}<br/><strong>Indikator:</strong> ${esc(row.indikatorKetercapaian)}</td>
            <td style="text-align:justify;">${esc(row.baruBerkembang)}</td>
            <td style="text-align:justify;">${esc(row.layak)}</td>
            <td style="text-align:justify;">${esc(row.cakap)}</td>
            <td style="text-align:justify;">${esc(row.mahir)}</td>
          </tr>`,
        )
        .join('')}
    </table>

    <h3 style="margin:12pt 0 4pt 0;">B. Interval Nilai & Tindak Lanjut</h3>
    <table>
      <tr style="background:#ecfdf5;">
        <th style="width:75pt;">Interval Nilai</th>
        <th style="width:110pt;">Predikat</th>
        <th>Keterangan Capaian</th>
        <th>Tindak Lanjut Guru</th>
      </tr>
      ${kktp.intervalNilai
        .map(
          (iv) => `<tr>
            <td style="font-weight:bold;text-align:center;">${esc(iv.rentang)}</td>
            <td style="font-weight:bold;">${esc(iv.predikat)}</td>
            <td style="text-align:justify;">${esc(iv.keterangan)}</td>
            <td style="text-align:justify;">${esc(iv.tindakLanjut)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    ${signatureTable(input)}
  </body>
  </html>`;

  const safe = `${input.kelas}_${input.materiPokok}`.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 50);
  triggerWordDownload(html, `KKTP_${safe}.doc`);
}

export function exportAttendanceToWord(input: ModuleFormInput, attendance: ClassAttendanceState): void {
  const semLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const meetings = Array.from({ length: input.pertemuanCount }, (_, i) => i + 1);

  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
  <head>
    <meta charset="utf-8" />
    <title>Daftar Hadir Siswa - ${esc(input.kelas)}</title>
    <style>
      @page { size: A4 portrait; margin: 1.5cm; }
      body { font-family: 'Times New Roman', serif; font-size: 10.5pt; line-height: 1.4; color: #0f172a; }
      table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      th, td { border: 0.75pt solid #475569; padding: 4pt; vertical-align: top; }
    </style>
  </head>
  <body>
    <h2 style="text-align:center;margin:0 0 4pt 0;">DAFTAR HADIR & PRESENSI SISWA</h2>
    <p style="text-align:center;font-weight:bold;color:#065f46;margin-bottom:10pt;">${esc(input.schoolName)} &bull; ${esc(input.mapel)} &bull; ${esc(input.kelas)} (${esc(semLabel)})</p>
    <table style="margin-bottom:10pt;">
      <tr><td style="width:140pt;font-weight:bold;">Materi Pelajaran</td><td>${esc(input.materiPokok)}</td></tr>
      <tr><td style="font-weight:bold;">Tahun Ajaran</td><td>${esc(input.tahunPelajaran)}</td></tr>
      <tr><td style="font-weight:bold;">Jumlah Pertemuan</td><td>${input.pertemuanCount}x Pertemuan</td></tr>
    </table>
    <table>
      <tr style="background:#ecfdf5;">
        <th style="width:28pt;">No</th>
        <th style="width:75pt;">NIS/NISN</th>
        <th>Nama Lengkap Siswa</th>
        <th style="width:26pt;">L/P</th>
        ${meetings.map((m) => `<th style="width:45pt;">P.${m}</th>`).join('')}
        <th style="width:32pt;">H</th>
        <th style="width:32pt;">S</th>
        <th style="width:32pt;">I</th>
        <th style="width:32pt;">A</th>
        <th style="width:48pt;">% Hadir</th>
      </tr>
      ${attendance.students
        .map((st, idx) => {
          let h = 0;
          let s = 0;
          let iCount = 0;
          let a = 0;
          const cells = meetings
            .map((m) => {
              const status = attendance.records[`${m}:${st.id}`] || '-';
              if (status === 'H') h += 1;
              else if (status === 'S') s += 1;
              else if (status === 'I') iCount += 1;
              else if (status === 'A') a += 1;
              return `<td style="text-align:center;font-weight:bold;">${status}</td>`;
            })
            .join('');
          const pct = meetings.length > 0 ? Math.round((h / meetings.length) * 100) : 0;
          return `<tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td>${esc(st.nis || '-')}</td>
            <td>${esc(st.nama)}</td>
            <td style="text-align:center;">${esc(st.jenisKelamin)}</td>
            ${cells}
            <td style="text-align:center;">${h}</td>
            <td style="text-align:center;">${s}</td>
            <td style="text-align:center;">${iCount}</td>
            <td style="text-align:center;">${a}</td>
            <td style="text-align:center;font-weight:bold;">${pct}%</td>
          </tr>`;
        })
        .join('')}
    </table>
    <p style="margin-top:6pt;font-size:9.5pt;">Keterangan: H = Hadir, S = Sakit, I = Izin, A = Alpa (Tanpa Keterangan).</p>
    ${signatureTable(input)}
  </body>
  </html>`;

  const safe = `${input.kelas}_Sem${input.semester}`.replace(/[^a-zA-Z0-9_-]+/g, '_');
  triggerWordDownload(html, `Absensi_Siswa_${safe}.doc`);
}

export function exportBankSoalToWord(input: ModuleFormInput, bank: BankSoalData): void {
  const semLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
  <head>
    <meta charset="utf-8" />
    <title>${esc(bank.judulUjian)}</title>
    <style>
      @page { size: A4 portrait; margin: 1.5cm; }
      body { font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.45; color: #0f172a; }
      table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      th, td { border: 0.75pt solid #475569; padding: 4pt; vertical-align: top; }
      p { margin: 0 0 4pt 0; text-align: justify; }
      .page-break { page-break-before: always; }
    </style>
  </head>
  <body>
    <h2 style="text-align:center;margin:0 0 4pt 0;">KISI-KISI PENYUSUNAN SOAL SUMATIF</h2>
    <p style="text-align:center;font-weight:bold;color:#065f46;margin-bottom:10pt;">${esc(input.schoolName)} &bull; ${esc(input.mapel)} &bull; ${esc(input.kelas)} (${esc(semLabel)})</p>
    <p><strong>Materi Pelajaran:</strong> ${esc(input.materiPokok)}</p>
    <table>
      <tr style="background:#ecfdf5;">
        <th style="width:28pt;">No</th>
        <th style="width:24%;">Tujuan Pembelajaran</th>
        <th style="width:16%;">Materi</th>
        <th>Indikator Soal</th>
        <th style="width:55pt;">Level</th>
        <th style="width:75pt;">Bentuk & No. Soal</th>
      </tr>
      ${bank.kisiKisi
        .map(
          (k) => `<tr>
            <td style="text-align:center;">${k.no}</td>
            <td style="text-align:justify;">${esc(k.tujuanPembelajaran)}</td>
            <td>${esc(k.materiPokok)}</td>
            <td style="text-align:justify;">${esc(k.indikatorSoal)}</td>
            <td style="text-align:center;">${esc(k.levelKognitif)}</td>
            <td>${esc(k.bentukSoal)} (${esc(k.nomorSoal)})</td>
          </tr>`,
        )
        .join('')}
    </table>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h2 style="text-align:center;margin:0 0 4pt 0;">NASKAH SOAL EVALUASI (${esc(bank.judulUjian)})</h2>
    <p style="text-align:center;margin-bottom:10pt;">${esc(input.schoolName)} &bull; ${esc(input.mapel)} &bull; ${esc(input.kelas)} &bull; ${esc(semLabel)}</p>
    <p><strong>A. Pilihan Ganda (Pilihlah jawaban A, B, C, atau D yang paling tepat!)</strong></p>
    ${bank.soalPilihanGanda
      .map(
        (q) => `
      <div style="margin-bottom:8pt;page-break-inside:avoid;">
        <p style="margin-bottom:2pt;"><strong>${q.nomor}.</strong> ${esc(q.pertanyaan)}</p>
        <p style="margin-left:16pt;margin-bottom:0;">${q.pilihan.map((opt) => esc(opt)).join('<br/>')}</p>
      </div>`,
      )
      .join('')}

    <p style="margin-top:12pt;"><strong>B. Soal Esai / Uraian (Jawablah dengan jelas dan tepat!)</strong></p>
    ${bank.soalEsai
      .map(
        (e) => `
      <div style="margin-bottom:10pt;page-break-inside:avoid;">
        <p><strong>${e.nomor}.</strong> ${esc(e.pertanyaan)} <em>(Skor Maks: ${e.skorMaks})</em></p>
      </div>`,
      )
      .join('')}
    ${signatureTable(input)}

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h2 style="text-align:center;margin:0 0 8pt 0;">KUNCI JAWABAN & PEDOMAN PENSKORAN (PEGANGAN GURU)</h2>
    <p><strong>A. Kunci Jawaban & Pembahasan Pilihan Ganda (No. 1–${bank.soalPilihanGanda.length})</strong></p>
    <table>
      <tr style="background:#ecfdf5;">
        <th style="width:36pt;">No</th>
        <th style="width:55pt;">Kunci</th>
        <th>Pembahasan Singkat</th>
      </tr>
      ${bank.soalPilihanGanda
        .map(
          (q) => `<tr>
            <td style="text-align:center;font-weight:bold;">${q.nomor}</td>
            <td style="text-align:center;font-weight:bold;">${esc(q.kunciJawaban)}</td>
            <td style="text-align:justify;">${esc(q.pembahasan)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:10pt;"><strong>B. Pedoman Penskoran Soal Esai</strong></p>
    <table>
      <tr style="background:#ecfdf5;">
        <th style="width:36pt;">No</th>
        <th>Pertanyaan & Pedoman Jawaban</th>
        <th style="width:65pt;">Skor Maks</th>
      </tr>
      ${bank.soalEsai
        .map(
          (e) => `<tr>
            <td style="text-align:center;font-weight:bold;">${e.nomor}</td>
            <td style="text-align:justify;"><strong>Soal:</strong> ${esc(e.pertanyaan)}<br/><strong>Pedoman:</strong> ${esc(e.pedomanJawaban)}</td>
            <td style="text-align:center;font-weight:bold;">${e.skorMaks}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:8pt;"><strong>Rumus Pengolahan Nilai Akhir:</strong> ${esc(bank.rumusNilaiAkhir)}</p>
  </body>
  </html>`;

  const safe = `${input.kelas}_${input.materiPokok}`.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 45);
  triggerWordDownload(html, `Kisi_Soal_50PG_5Esai_${safe}.doc`);
}
