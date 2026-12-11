import { getDimensiProfilLulusanDetail, getSubjectProfile } from '../data/paiCurriculum';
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
      <tr><td style="width:165pt;padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">1. Capaian Pembelajaran</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(input.capaianPembelajaran)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">2. Tujuan Pembelajaran</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${ol(content.desainPembelajaran.tujuanPembelajaran)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">3. Pemahaman Bermakna</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.desainPembelajaran.pemahamanBermakna)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">4. Pertanyaan Pemantik</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${ol(content.desainPembelajaran.pertanyaanPemantik)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">5. Kemitraan & Lingkungan</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.desainPembelajaran.kemitraanPembelajaran)} ${esc(content.desainPembelajaran.lingkunganPembelajaran)}</td></tr>
      <tr><td style="padding:4pt;border:0.5pt solid #cbd5e1;font-weight:bold;">6. Pemanfaatan Digital</td><td style="padding:4pt;border:0.5pt solid #cbd5e1;text-align:justify;">${esc(content.desainPembelajaran.pemanfaatanDigital)}</td></tr>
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
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 1. INSTRUMEN ASESMEN DIAGNOSTIK</h3>
    <p>${esc(content.lampiran1Diagnostik.pengantar)}</p>
    <p><strong>A. Diagnostik Non-Kognitif:</strong></p>${ol(content.lampiran1Diagnostik.instrumenNonKognitif)}
    <p style="margin-top:6pt;"><strong>B. Diagnostik Kognitif:</strong></p>${ol(content.lampiran1Diagnostik.instrumenKognitif)}
    <p style="margin-top:6pt;"><strong>Tindak Lanjut Pemetaan:</strong> ${esc(content.lampiran1Diagnostik.tindakLanjutPemetaan)}</p>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 2. PENILAIAN SIKAP (NON-TES)</h3>
    <p>${esc(content.lampiran2PenilaianSikap.pengantar)}</p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:15%;">Aspek</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:21%;">Indikator</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Skor 4</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Skor 3</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Skor 2</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Skor 1</th>
      </tr>
      ${content.lampiran2PenilaianSikap.aspekSikap
        .map(
          (r) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;font-weight:bold;">${esc(r.aspek)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.indikator)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.skor4)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.skor3)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.skor2)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.skor1)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:8pt;"><strong>Catatan Jurnal Observasi:</strong> ${esc(content.lampiran2PenilaianSikap.jurnalObservasiKeterangan)}</p>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">${esc(subjectProfile.lampiran3Heading.toUpperCase())}</h3>
    <p>${esc(content.lampiran3AsesmenFormatif.pengantar)}</p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:20%;">Kriteria</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Sangat Baik (4)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Baik (3)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Cukup (2)</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Perlu Bimbingan (1)</th>
      </tr>
      ${content.lampiran3AsesmenFormatif.rubrikPraktik
        .map(
          (r) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;font-weight:bold;">${esc(r.kriteria)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.sangatBaik)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.baik)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.cukup)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(r.perluBimbingan)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:8pt;"><strong>Panduan Penilaian Harian:</strong> ${esc(content.lampiran3AsesmenFormatif.panduanPenilaianHarian)}</p>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 4. ASESMEN SUMATIF (KISI-KISI, SOAL & PENSKORAN)</h3>
    <p>${esc(content.lampiran4AsesmenSumatif.pengantar)}</p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:30pt;">No</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Indikator Soal</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:95pt;">Level Kognitif</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:110pt;">Bentuk Soal</th>
      </tr>
      ${content.lampiran4AsesmenSumatif.kisiKisi
        .map(
          (k) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;">${k.no}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(k.indikator)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(k.levelKognitif)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(k.bentukSoal)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:6pt;"><strong>Soal Pilihan Ganda:</strong></p>
    ${content.lampiran4AsesmenSumatif.soalPilihanGanda
      .map(
        (q) => `<p>${q.nomor}. ${esc(q.pertanyaan)}<br/>&nbsp;&nbsp;&nbsp;${q.pilihan.map((o) => esc(o)).join(' | ')} (Kunci: ${esc(q.kunciJawaban)})</p>`,
      )
      .join('')}
    <p style="margin-top:6pt;"><strong>Soal Uraian:</strong></p>
    ${content.lampiran4AsesmenSumatif.soalUraian
      .map(
        (u) => `<p>${u.nomor}. ${esc(u.pertanyaan)} (Skor Maks: ${u.skorMaks})<br/>&nbsp;&nbsp;&nbsp;<em>Pedoman:</em> ${esc(u.pedomanJawaban)}</p>`,
      )
      .join('')}
    <p><strong>Rumus Nilai Akhir:</strong> ${esc(content.lampiran4AsesmenSumatif.rumusNilaiAkhir)}</p>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 5. LEMBAR REFLEKSI & UMPAN BALIK</h3>
    <p>${esc(content.lampiran5Refleksi.pengantar)}</p>
    <p><strong>A. Refleksi Peserta Didik:</strong></p>${ol(content.lampiran5Refleksi.refleksiPesertaDidik)}
    <p style="margin-top:6pt;"><strong>B. Refleksi Pendidik:</strong></p>${ol(content.lampiran5Refleksi.refleksiPendidik)}
    <p style="margin-top:6pt;"><strong>C. Umpan Balik Teman Sebaya:</strong></p>${ol(content.lampiran5Refleksi.lembarUmpanBalikTeman)}

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">${esc(subjectProfile.lampiran6Heading.toUpperCase())}</h3>
    <p style="font-weight:bold;font-size:11.5pt;">${esc(content.lampiran6MateriLengkap.judulMateri)}</p>
    <div style="border:1pt solid #065f46;padding:8pt;background:#f8fafc;margin:6pt 0;">
      <p style="font-weight:bold;">${esc(subjectProfile.lampiran6DalilBoxLabel)} (${esc(content.lampiran6MateriLengkap.dalilNaqli.sumber)})</p>
      <p style="text-align:right;font-size:14pt;direction:rtl;">${esc(content.lampiran6MateriLengkap.dalilNaqli.teksArab)}</p>
      <p style="font-style:italic;">${esc(content.lampiran6MateriLengkap.dalilNaqli.transliterasi)}</p>
      <p><strong>Artinya:</strong> "${esc(content.lampiran6MateriLengkap.dalilNaqli.terjemahan)}"</p>
    </div>
    ${content.lampiran6MateriLengkap.uraianMendalam.map((p) => `<p>${esc(p)}</p>`).join('')}
    <p><strong>${esc(subjectProfile.lampiran6KonsepHeading)}:</strong></p>${ol(content.lampiran6MateriLengkap.tajwidAtauKonsepKunci)}
    <p style="margin-top:6pt;"><strong>${esc(subjectProfile.lampiran6ImplementasiHeading)}:</strong></p>${ol(content.lampiran6MateriLengkap.implementasiKehidupan)}

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 7. MEDIA PEMBELAJARAN DIGITAL</h3>
    <p>${esc(content.lampiran7MediaDigital.pengantar)}</p>
    <table>
      <tr style="background:#f1f5f9;">
        <th style="border:0.75pt solid #475569;padding:4pt;width:25%;">Nama Media</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:16%;">Jenis</th>
        <th style="border:0.75pt solid #475569;padding:4pt;">Kegunaan Dalam Kelas</th>
        <th style="border:0.75pt solid #475569;padding:4pt;width:22%;">Sumber / Tautan</th>
      </tr>
      ${content.lampiran7MediaDigital.daftarMedia
        .map(
          (m) => `<tr>
            <td style="border:0.75pt solid #475569;padding:4pt;font-weight:bold;">${esc(m.namaMedia)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(m.jenis)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(m.kegunaanDalamKelas)}</td>
            <td style="border:0.75pt solid #475569;padding:4pt;">${esc(m.tautanAtauSumber)}</td>
          </tr>`,
        )
        .join('')}
    </table>
    <p style="margin-top:8pt;"><strong>Panduan Pemanfaatan Aman:</strong> ${esc(content.lampiran7MediaDigital.panduanPemanfaatanAman)}</p>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#fef3c7;padding:5pt;border-bottom:1.5pt solid #b45309;">LAMPIRAN 8. LEMBAR KERJA PESERTA DIDIK (LKPD)</h3>
    <p style="font-weight:bold;">${esc(content.lampiran8Lkpd.judulLkpd)}</p>
    <p>${esc(content.lampiran8Lkpd.pengantar)}</p>
    <p><strong>Petunjuk Belajar:</strong></p>${ol(content.lampiran8Lkpd.petunjukBelajar)}
    ${content.lampiran8Lkpd.tugasPerPertemuan
      .map(
        (t) => `<div style="border:0.75pt solid #64748b;padding:6pt;margin-top:6pt;">
          <p style="font-weight:bold;">Aktivitas ${t.nomor}: ${esc(t.judulAktivitas)}</p>
          <p>${esc(t.instruksi)}</p>
          ${ol(t.daftarSoal)}
          <p style="font-style:italic;margin-top:4pt;">Catatan Jawaban: ${esc(t.catatanJawaban)}</p>
        </div>`,
      )
      .join('')}
    <p style="margin-top:6pt;"><strong>Rubrik Penilaian LKPD:</strong> ${esc(content.lampiran8Lkpd.rubrikPenilaianLkpd)}</p>

    <br clear="all" class="page-break" style="page-break-before:always;" />
    <h3 style="background:#ecfdf5;padding:5pt;border-bottom:1.5pt solid #065f46;">LAMPIRAN 9. PROGRAM PENGAYAAN & REMEDIAL</h3>
    <p>${esc(content.lampiran9PengayaanRemedial.pengantar)}</p>
    <p><strong>A. Program Pengayaan (${esc(content.lampiran9PengayaanRemedial.programPengayaan.sasaran)})</strong></p>
    <p>Tujuan: ${esc(content.lampiran9PengayaanRemedial.programPengayaan.tujuan)}</p>
    ${ol(content.lampiran9PengayaanRemedial.programPengayaan.kegiatan)}
    <p>Pelaksanaan: ${esc(content.lampiran9PengayaanRemedial.programPengayaan.pelaksanaan)}</p>
    <p style="margin-top:8pt;"><strong>B. Program Remedial (${esc(content.lampiran9PengayaanRemedial.programRemedial.sasaran)})</strong></p>
    <p>Tujuan: ${esc(content.lampiran9PengayaanRemedial.programRemedial.tujuan)}</p>
    ${ol(content.lampiran9PengayaanRemedial.programRemedial.kegiatan)}
    <p>Pelaksanaan: ${esc(content.lampiran9PengayaanRemedial.programRemedial.pelaksanaan)}</p>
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
