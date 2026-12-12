import QRCode from 'qrcode';
import type { ModuleFormInput, QuizScoreEntry } from '../types/module';
import {
  buildCertificateQrPayload,
  buildCertificateVerificationCode,
  encodeCode39Bars,
  type CertificateVerificationInput,
} from './certificateVerification';
import { isSafeImageDataUrl } from './imageBackgroundRemover';

export type TopRank = 1 | 2 | 3;

interface ExportCertificatePngParams {
  rank: TopRank;
  winner: QuizScoreEntry;
  input: ModuleFormInput;
  judulQuis: string;
  tanggalTerbit: string;
  nomorSertifikat?: string;
}

const RANK_THEME: Record<
  TopRank,
  {
    kicker: string;
    roman: string;
    inkHex: string;
  }
> = {
  1: {
    kicker: 'PERINGKAT 1  ·  PREDIKAT EMAS  ·  TERBAIK I',
    roman: 'I',
    inkHex: '#8C6214',
  },
  2: {
    kicker: 'PERINGKAT 2  ·  PREDIKAT PERAK  ·  TERBAIK II',
    roman: 'II',
    inkHex: '#475569',
  },
  3: {
    kicker: 'PERINGKAT 3  ·  PREDIKAT PERUNGGU  ·  TERBAIK III',
    roman: 'III',
    inkHex: '#8B4513',
  },
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function formatNip(nip?: string): string {
  const cleaned = (nip || '').trim();
  if (!cleaned || /^nip\.?\s*-?$/i.test(cleaned) || cleaned === '-') return '-';
  if (/^nip\.?\s+/i.test(cleaned)) {
    return `NIP. ${cleaned.replace(/^nip\.?\s+/i, '')}`;
  }
  return `NIP. ${cleaned}`;
}

function drawArchivalRadialWatermark(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = 0.065;

  ctx.strokeStyle = '#0C3B2E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = '#B68A35';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 182, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = '#0C3B2E';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-142, -142, 284, 284);

  ctx.save();
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = '#B68A35';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-142, -142, 284, 284);
  ctx.restore();

  ctx.strokeStyle = '#0C3B2E';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 82, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawCornerFiligree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);

  // Outer emerald corner bracket
  ctx.strokeStyle = '#0C3B2E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 88);
  ctx.lineTo(0, 0);
  ctx.lineTo(88, 0);
  ctx.stroke();

  // Inner antique gold L-line
  ctx.strokeStyle = '#B68A35';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(14, 72);
  ctx.lineTo(14, 14);
  ctx.lineTo(72, 14);
  ctx.stroke();

  // Arabesque quarter-curves
  ctx.beginPath();
  ctx.moveTo(14, 42);
  ctx.bezierCurveTo(32, 42, 42, 32, 42, 14);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(12, 59, 46, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(22, 62);
  ctx.bezierCurveTo(46, 56, 56, 46, 62, 22);
  ctx.stroke();

  // Corner rosette dots & diamond
  ctx.fillStyle = '#B68A35';
  ctx.beginPath();
  ctx.arc(14, 14, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(42, 26);
  ctx.lineTo(49, 33);
  ctx.lineTo(42, 40);
  ctx.lineTo(35, 33);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0C3B2E';
  ctx.beginPath();
  ctx.arc(74, 14, 2.5, 0, Math.PI * 2);
  ctx.arc(14, 74, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawInstitutionalCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Delicate laurel arcs
  ctx.strokeStyle = '#B68A35';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-78, 8);
  ctx.bezierCurveTo(-60, 15, -40, 10, -28, 0);
  ctx.moveTo(-70, -2);
  ctx.bezierCurveTo(-56, 4, -42, 1, -32, -6);
  ctx.moveTo(78, 8);
  ctx.bezierCurveTo(60, 15, 40, 10, 28, 0);
  ctx.moveTo(70, -2);
  ctx.bezierCurveTo(56, 4, 42, 1, 32, -6);
  ctx.stroke();

  // 8-point Rub el Hizb emblem
  ctx.fillStyle = '#FCF9F2';
  ctx.strokeStyle = '#0C3B2E';
  ctx.lineWidth = 2.4;
  ctx.fillRect(-16, -16, 32, 32);
  ctx.strokeRect(-16, -16, 32, 32);

  ctx.save();
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = '#B68A35';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-16, -16, 32, 32);
  ctx.restore();

  ctx.fillStyle = '#0C3B2E';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#D4AF37';
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCenterVerificationBarcode(
  ctx: CanvasRenderingContext2D,
  verificationInput: CertificateVerificationInput,
  centerX: number,
  topY: number,
): void {
  const code = buildCertificateVerificationCode(verificationInput);
  const qrPayload = buildCertificateQrPayload(verificationInput);
  const qr = QRCode.create(qrPayload, { errorCorrectionLevel: 'M' });
  const qrModulesSize = qr.modules.size;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Header label
  ctx.fillStyle = '#0C3B2E';
  ctx.font = 'bold 13px Inter, system-ui, sans-serif';
  ctx.fillText('VERIFIKASI IDENTITAS SISWA', centerX, topY);

  // Framed QR Code
  const qrPad = 9;
  const qrBoxSize = 134;
  const qrBoxX = centerX - qrBoxSize / 2;
  const qrBoxY = topY + 18;

  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = 'rgba(182, 138, 53, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.fillRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);
  ctx.strokeRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);

  const cellSize = (qrBoxSize - qrPad * 2) / qrModulesSize;
  ctx.fillStyle = '#092D23';
  for (let r = 0; r < qrModulesSize; r += 1) {
    for (let c = 0; c < qrModulesSize; c += 1) {
      if (qr.modules.get(r, c)) {
        ctx.fillRect(
          qrBoxX + qrPad + c * cellSize,
          qrBoxY + qrPad + r * cellSize,
          Math.ceil(cellSize * 100) / 100,
          Math.ceil(cellSize * 100) / 100,
        );
      }
    }
  }

  // Linear Code-39 Barcode directly underneath QR
  const { bars, totalWidth } = encodeCode39Bars(code);
  const barBoxW = 216;
  const barBoxH = 34;
  const barBoxX = centerX - barBoxW / 2;
  const barBoxY = qrBoxY + qrBoxSize + 12;

  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = 'rgba(12, 59, 46, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.fillRect(barBoxX, barBoxY, barBoxW, barBoxH);
  ctx.strokeRect(barBoxX, barBoxY, barBoxW, barBoxH);

  const innerPadX = 10;
  const innerPadY = 6;
  const scaleX = (barBoxW - innerPadX * 2) / totalWidth;
  ctx.fillStyle = '#092D23';
  for (const bar of bars) {
    ctx.fillRect(
      barBoxX + innerPadX + bar.x * scaleX,
      barBoxY + innerPadY,
      bar.width * scaleX,
      barBoxH - innerPadY * 2,
    );
  }

  // Code + micro-caption
  ctx.fillStyle = '#092D23';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(code, centerX, barBoxY + barBoxH + 16);

  ctx.fillStyle = '#6B6459';
  ctx.font = '600 11px Inter, system-ui, sans-serif';
  ctx.fillText('PINDAI CEK DATA SISWA', centerX, barBoxY + barBoxH + 34);

  ctx.restore();
}

export async function downloadCertificatePng({
  rank,
  winner,
  input,
  judulQuis,
  tanggalTerbit,
  nomorSertifikat,
}: ExportCertificatePngParams): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  const W = 1754;
  const H = 1240;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia di browser.');

  const theme = RANK_THEME[rank];

  // Warm archival alabaster parchment radial gradient
  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.38, 120, W / 2, H / 2, W * 0.68);
  bgGrad.addColorStop(0, '#FFFDF8');
  bgGrad.addColorStop(0.62, '#FAF5E8');
  bgGrad.addColorStop(1, '#F2E9D4');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Outer multi-layered engraved diplomatic borders
  ctx.strokeStyle = '#0C3B2E';
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  ctx.strokeStyle = '#B68A35';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.strokeStyle = 'rgba(12, 59, 46, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(70, 70, W - 140, H - 140);

  // Ornamental arabesque corner filigree + subtle radial geometric watermark
  drawCornerFiligree(ctx, 82, 82, 1, 1);
  drawCornerFiligree(ctx, W - 82, 82, -1, 1);
  drawCornerFiligree(ctx, 82, H - 82, 1, -1);
  drawCornerFiligree(ctx, W - 82, H - 82, -1, -1);
  drawArchivalRadialWatermark(ctx, W / 2, 540);

  // Top Institutional Crest
  drawInstitutionalCrest(ctx, W / 2, 138);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // School header
  ctx.fillStyle = '#0C3B2E';
  ctx.font = 'bold 21px Cinzel, "Playfair Display", "Noto Serif", serif';
  ctx.fillText(input.schoolName.toUpperCase(), W / 2, 198);

  if (nomorSertifikat) {
    ctx.fillStyle = '#6B6459';
    ctx.font = '600 17px Inter, system-ui, sans-serif';
    ctx.fillText(`Nomor: ${nomorSertifikat}`, W / 2, 232);
  }

  // Main Certificate Title
  ctx.fillStyle = '#092D23';
  ctx.font = 'bold 62px Cinzel, "Playfair Display", "Noto Serif", serif';
  ctx.fillText('SERTIFIKAT PENGHARGAAN', W / 2, 294);

  // Gold hairline divider with central diamond ornament
  const divY = 344;
  const lineGradL = ctx.createLinearGradient(W / 2 - 320, divY, W / 2 - 14, divY);
  lineGradL.addColorStop(0, 'rgba(182, 138, 53, 0)');
  lineGradL.addColorStop(1, '#B68A35');
  ctx.strokeStyle = lineGradL;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 320, divY);
  ctx.lineTo(W / 2 - 16, divY);
  ctx.stroke();

  const lineGradR = ctx.createLinearGradient(W / 2 + 14, divY, W / 2 + 320, divY);
  lineGradR.addColorStop(0, '#B68A35');
  lineGradR.addColorStop(1, 'rgba(182, 138, 53, 0)');
  ctx.strokeStyle = lineGradR;
  ctx.beginPath();
  ctx.moveTo(W / 2 + 16, divY);
  ctx.lineTo(W / 2 + 320, divY);
  ctx.stroke();

  ctx.fillStyle = '#B68A35';
  ctx.beginPath();
  ctx.moveTo(W / 2, divY - 8);
  ctx.lineTo(W / 2 + 8, divY);
  ctx.lineTo(W / 2, divY + 8);
  ctx.lineTo(W / 2 - 8, divY);
  ctx.closePath();
  ctx.fill();

  // Zero-pill engraved rank kicker
  ctx.fillStyle = theme.inkHex;
  ctx.font = 'bold 21px Cinzel, "Noto Serif", serif';
  ctx.fillText(theme.kicker, W / 2, 386);

  // Dedication line
  ctx.fillStyle = '#57534E';
  ctx.font = 'italic 27px "Cormorant Garamond", "Noto Serif", serif';
  ctx.fillText('Dengan rasa hormat dan apresiasi setinggi-tingginya diberikan kepada:', W / 2, 446);

  // Winner Name
  ctx.fillStyle = '#141917';
  ctx.font = 'bold 62px "Playfair Display", "Noto Serif", serif';
  ctx.fillText(winner.nama, W / 2, 518);

  // Tapered antique gold underline beneath winner name
  const nameWidth = Math.min(Math.max(ctx.measureText(winner.nama).width + 120, 440), 1120);
  ctx.strokeStyle = '#B68A35';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - nameWidth / 2, 566);
  ctx.lineTo(W / 2 + nameWidth / 2, 566);
  ctx.stroke();

  if (winner.nis) {
    ctx.fillStyle = '#6B6459';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText(`NIS / NISN : ${winner.nis}`, W / 2, 598);
  }

  // Citation Description
  const quizTitle = judulQuis.trim() || `Kuis Evaluasi ${input.materiPokok}`;
  const semesterLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const desc = `Atas prestasi akademik gemilang dengan meraih Peringkat ${rank} (Nilai Terbaik ${theme.roman}) melalui perolehan skor ${winner.skor} pada ${quizTitle}, mata pelajaran ${input.mapel}, ${input.kelas} (${semesterLabel}) Tahun Pelajaran ${input.tahunPelajaran}.`;

  ctx.fillStyle = '#292524';
  ctx.font = '500 28px "Cormorant Garamond", "Noto Serif", serif';
  const lines = wrapText(ctx, desc, 1180);
  let textY = winner.nis ? 654 : 636;
  for (const line of lines) {
    ctx.fillText(line, W / 2, textY);
    textY += 38;
  }

  // Signatures section (Left Kepsek, Center Barcode Verification, Right Guru Mapel)
  const leftSigX = 390;
  const rightSigX = W - 390;
  const sigHeaderY = 830;

  ctx.fillStyle = '#57534E';
  ctx.font = 'italic 23px "Cormorant Garamond", "Noto Serif", serif';
  ctx.fillText('Mengetahui,', leftSigX, sigHeaderY);
  ctx.fillText(tanggalTerbit || input.kotaTanggal, rightSigX, sigHeaderY);

  ctx.fillStyle = '#1C1917';
  ctx.font = '600 21px Inter, system-ui, sans-serif';
  ctx.fillText(`Kepala ${input.schoolName}`, leftSigX, sigHeaderY + 34);
  ctx.fillText('Guru Mata Pelajaran', rightSigX, sigHeaderY + 34);

  // Center Student Identity QR & Code-39 Verification Barcode between signatures
  drawCenterVerificationBarcode(
    ctx,
    {
      schoolName: input.schoolName,
      studentName: winner.nama,
      nis: winner.nis,
      rank,
      score: winner.skor,
      quizTitle,
      mapel: input.mapel,
      kelas: input.kelas,
      semester: input.semester,
      tahunPelajaran: input.tahunPelajaran,
      nomorSertifikat,
    },
    W / 2,
    858,
  );

  // Draw stamp & signatures if present
  const [headImg, stampImg, teacherImg] = await Promise.all([
    isSafeImageDataUrl(input.headmasterSignature)
      ? loadImage(input.headmasterSignature as string)
      : Promise.resolve(null),
    isSafeImageDataUrl(input.schoolStamp)
      ? loadImage(input.schoolStamp as string)
      : Promise.resolve(null),
    isSafeImageDataUrl(input.teacherSignature)
      ? loadImage(input.teacherSignature as string)
      : Promise.resolve(null),
  ]);

  const placements = input.signaturePlacements;
  const sigBoxCenterY = 958;

  if (stampImg) {
    const scale = (placements?.schoolStamp?.scale ?? 100) / 100;
    const ox = (placements?.schoolStamp?.offsetX ?? 0) * 1.3;
    const oy = (placements?.schoolStamp?.offsetY ?? 0) * 1.3;
    const targetH = 125 * scale;
    const targetW = (stampImg.width / Math.max(1, stampImg.height)) * targetH;
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(
      stampImg,
      leftSigX - 115 - targetW / 2 + ox,
      sigBoxCenterY - targetH / 2 + oy,
      targetW,
      targetH,
    );
    ctx.restore();
  }

  if (headImg) {
    const scale = (placements?.headmasterSignature?.scale ?? 100) / 100;
    const ox = (placements?.headmasterSignature?.offsetX ?? 0) * 1.3;
    const oy = (placements?.headmasterSignature?.offsetY ?? 0) * 1.3;
    const ratio = Math.min(220 / Math.max(1, headImg.width), 115 / Math.max(1, headImg.height));
    const drawW = headImg.width * ratio * scale;
    const drawH = headImg.height * ratio * scale;
    ctx.drawImage(headImg, leftSigX - drawW / 2 + ox, sigBoxCenterY - drawH / 2 + oy, drawW, drawH);
  }

  if (teacherImg) {
    const scale = (placements?.teacherSignature?.scale ?? 100) / 100;
    const ox = (placements?.teacherSignature?.offsetX ?? 0) * 1.3;
    const oy = (placements?.teacherSignature?.offsetY ?? 0) * 1.3;
    const ratio = Math.min(220 / Math.max(1, teacherImg.width), 115 / Math.max(1, teacherImg.height));
    const drawW = teacherImg.width * ratio * scale;
    const drawH = teacherImg.height * ratio * scale;
    ctx.drawImage(teacherImg, rightSigX - drawW / 2 + ox, sigBoxCenterY - drawH / 2 + oy, drawW, drawH);
  }

  // Names & NIPs
  const nameY = 1048;
  ctx.fillStyle = '#141917';
  ctx.font = 'bold 21px Inter, system-ui, sans-serif';
  ctx.fillText(input.headmasterName, leftSigX, nameY);
  ctx.fillText(input.teacherName, rightSigX, nameY);

  const leftNameW = Math.max(ctx.measureText(input.headmasterName).width + 32, 230);
  const rightNameW = Math.max(ctx.measureText(input.teacherName).width + 32, 230);
  ctx.strokeStyle = 'rgba(41, 37, 36, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(leftSigX - leftNameW / 2, nameY + 18);
  ctx.lineTo(leftSigX + leftNameW / 2, nameY + 18);
  ctx.moveTo(rightSigX - rightNameW / 2, nameY + 18);
  ctx.lineTo(rightSigX + rightNameW / 2, nameY + 18);
  ctx.stroke();

  ctx.fillStyle = '#57534E';
  ctx.font = '17px Inter, system-ui, sans-serif';
  ctx.fillText(formatNip(input.headmasterNip), leftSigX, nameY + 42);
  ctx.fillText(formatNip(input.teacherNip), rightSigX, nameY + 42);

  // Trigger file download
  const safeName = winner.nama.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'Siswa';
  const link = document.createElement('a');
  link.download = `Sertifikat_Peringkat_${rank}_${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
