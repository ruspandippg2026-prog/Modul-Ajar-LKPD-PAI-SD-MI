import type { jsPDF } from 'jspdf';

export type LampiranPrintId =
  | 'lampiran-asesmen-diagnostik'
  | 'lampiran-penilaian-sikap'
  | 'lampiran-asesmen-formatif'
  | 'lampiran-asesmen-sumatif'
  | 'lampiran-refleksi'
  | 'lampiran-materi'
  | 'lampiran-media'
  | 'lampiran-lkpd-cetak'
  | 'lampiran-pengayaan';

export type PrintPdfScope = 'full' | 'inti' | LampiranPrintId;

const LAMPIRAN_FILE_PREFIX: Record<LampiranPrintId, string> = {
  'lampiran-asesmen-diagnostik': 'Lampiran_1_Asesmen_Diagnostik',
  'lampiran-penilaian-sikap': 'Lampiran_2_Penilaian_Sikap',
  'lampiran-asesmen-formatif': 'Lampiran_3_Asesmen_Formatif',
  'lampiran-asesmen-sumatif': 'Lampiran_4_Asesmen_Sumatif',
  'lampiran-refleksi': 'Lampiran_5_Refleksi_Umpan_Balik',
  'lampiran-materi': 'Lampiran_6_Materi_Pembelajaran',
  'lampiran-media': 'Lampiran_7_Media_Pembelajaran_Digital',
  'lampiran-lkpd-cetak': 'Lampiran_8_LKPD_Terstruktur',
  'lampiran-pengayaan': 'Lampiran_9_Pengayaan_Remedial',
};

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const MARGIN_X_MM = 12;
const MARGIN_Y_MM = 12;
const CONTENT_W_MM = A4_WIDTH_MM - MARGIN_X_MM * 2;
const CONTENT_H_MM = A4_HEIGHT_MM - MARGIN_Y_MM * 2;
const RENDER_WIDTH_PX = 740;

function sanitizeFileSlug(text: string): string {
  return (text || 'Modul_Ajar')
    .replace(/[^a-zA-Z0-9\s_-]+/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 60);
}

export function isLampiranPrintId(scope: PrintPdfScope): scope is LampiranPrintId {
  return scope !== 'full' && scope !== 'inti';
}

export function getPdfDocumentTitle(scope: PrintPdfScope, materiPokok: string, kelas?: string): string {
  const slug = sanitizeFileSlug([materiPokok, kelas || ''].filter(Boolean).join('_'));
  if (scope === 'inti') {
    return `Modul_Ajar_Inti_A-F_${slug}`;
  }
  if (scope === 'full') {
    return `Modul_Ajar_Lengkap_A-G_${slug}`;
  }
  return `${LAMPIRAN_FILE_PREFIX[scope]}_${slug}`;
}

function cleanClonedSubtree(root: HTMLElement): void {
  root.querySelectorAll('.no-print').forEach((el) => el.remove());
  root.removeAttribute('contenteditable');
  root.querySelectorAll('[contenteditable]').forEach((el) => el.removeAttribute('contenteditable'));
  root.querySelectorAll('.lampiran-page').forEach((el) => {
    const htmlEl = el as HTMLElement;
    htmlEl.style.minHeight = '0';
    htmlEl.style.height = 'auto';
  });
  if (root.classList.contains('lampiran-page')) {
    root.style.minHeight = '0';
    root.style.height = 'auto';
  }
}

async function captureFragmentToCanvas(
  html2canvas: (el: HTMLElement, opts?: Record<string, unknown>) => Promise<HTMLCanvasElement>,
  buildNodes: () => HTMLElement[],
): Promise<HTMLCanvasElement> {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.position = 'fixed';
  host.style.left = '-100000px';
  host.style.top = '0';
  host.style.width = `${RENDER_WIDTH_PX}px`;
  host.style.backgroundColor = '#ffffff';
  host.style.color = '#0f172a';
  host.style.padding = '8px 6px';
  host.style.boxSizing = 'border-box';
  host.style.zIndex = '-1';

  const sheet = document.createElement('div');
  sheet.className = 'modul-doc-sheet space-y-6';
  sheet.style.width = '100%';
  sheet.style.backgroundColor = '#ffffff';
  sheet.style.color = '#0f172a';

  const nodes = buildNodes();
  for (const node of nodes) {
    cleanClonedSubtree(node);
    sheet.appendChild(node);
  }
  host.appendChild(sheet);
  document.body.appendChild(host);

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const imgs = Array.from(host.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) =>
        typeof img.decode === 'function' ? img.decode().catch(() => undefined) : Promise.resolve(),
      ),
    );
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => setTimeout(resolve, 40));
    });

    return await html2canvas(host, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      width: RENDER_WIDTH_PX,
      windowWidth: RENDER_WIDTH_PX,
    });
  } finally {
    host.remove();
  }
}

function findCleanBreakY(
  ctx: CanvasRenderingContext2D,
  width: number,
  startY: number,
  idealEndY: number,
): number {
  const minY = Math.max(startY + Math.floor((idealEndY - startY) * 0.58), idealEndY - 240);
  const searchHeight = idealEndY - minY;
  if (searchHeight <= 8) return idealEndY;

  const imgData = ctx.getImageData(0, minY, width, searchHeight + 1).data;
  let bestY = idealEndY;
  let bestDarkCount = Number.POSITIVE_INFINITY;

  for (let offset = searchHeight; offset >= 0; offset -= 1) {
    const rowBase = offset * width * 4;
    let darkCount = 0;
    for (let x = 0; x < width; x += 3) {
      const idx = rowBase + x * 4;
      const r = imgData[idx];
      const g = imgData[idx + 1];
      const b = imgData[idx + 2];
      if (r < 195 && g < 195 && b < 195) {
        darkCount += 1;
        if (darkCount >= bestDarkCount && bestDarkCount <= 3) {
          break;
        }
      }
    }
    if (darkCount === 0) {
      return minY + offset;
    }
    if (darkCount < bestDarkCount) {
      bestDarkCount = darkCount;
      bestY = minY + offset;
    }
  }

  return bestY;
}

function appendCanvasToPdf(
  pdf: jsPDF,
  canvas: HTMLCanvasElement,
  options: { startOnNewPage: boolean; fitSinglePageIfClose?: boolean },
): void {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const maxSlicePx = Math.floor(canvas.width * (CONTENT_H_MM / CONTENT_W_MM));

  // If fragment fits on 1 page (or within 8% overflow for single-lampiran), scale cleanly to 1 page
  if (
    canvas.height <= maxSlicePx ||
    (options.fitSinglePageIfClose && canvas.height <= maxSlicePx * 1.1)
  ) {
    if (options.startOnNewPage) {
      pdf.addPage();
    }
    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const naturalH = (canvas.height * CONTENT_W_MM) / canvas.width;
    if (naturalH <= CONTENT_H_MM) {
      pdf.addImage(imgData, 'JPEG', MARGIN_X_MM, MARGIN_Y_MM, CONTENT_W_MM, naturalH, undefined, 'FAST');
    } else {
      const scaledW = (canvas.width * CONTENT_H_MM) / canvas.height;
      const offsetX = MARGIN_X_MM + (CONTENT_W_MM - scaledW) / 2;
      pdf.addImage(imgData, 'JPEG', offsetX, MARGIN_Y_MM, scaledW, CONTENT_H_MM, undefined, 'FAST');
    }
    return;
  }

  let y = 0;
  let pageIndex = 0;
  while (y < canvas.height) {
    if (options.startOnNewPage || pageIndex > 0) {
      pdf.addPage();
    }
    const idealEnd = Math.min(canvas.height, y + maxSlicePx);
    const sliceEnd =
      idealEnd >= canvas.height || !ctx ? idealEnd : findCleanBreakY(ctx, canvas.width, y, idealEnd);
    const sliceH = Math.max(1, sliceEnd - y);

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sliceH;
    const sliceCtx = sliceCanvas.getContext('2d');
    if (sliceCtx) {
      sliceCtx.fillStyle = '#ffffff';
      sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      sliceCtx.drawImage(canvas, 0, y, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
    }

    const imgData = sliceCanvas.toDataURL('image/jpeg', 0.94);
    const renderH = (sliceH * CONTENT_W_MM) / canvas.width;
    pdf.addImage(imgData, 'JPEG', MARGIN_X_MM, MARGIN_Y_MM, CONTENT_W_MM, renderH, undefined, 'FAST');

    y = sliceEnd;
    pageIndex += 1;
  }
}

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 5000);
}

export async function downloadScopedPdf(
  scope: PrintPdfScope,
  materiPokok: string,
  kelas?: string,
): Promise<string> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro'),
  ]);

  const docTitle = getPdfDocumentTitle(scope, materiPokok, kelas);
  const fileName = `${docTitle}.pdf`;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  if (scope === 'inti') {
    const fullDoc = document.getElementById('full-document-container');
    if (!fullDoc) {
      throw new Error('Dokumen Modul Ajar belum tampil di layar.');
    }
    const canvas = await captureFragmentToCanvas(html2canvas, () => {
      const clone = fullDoc.cloneNode(true) as HTMLElement;
      clone.querySelector('#sec-lampiran')?.remove();
      return [clone];
    });
    appendCanvasToPdf(pdf, canvas, { startOnNewPage: false });
  } else if (isLampiranPrintId(scope)) {
    const lampiranEl = document.getElementById(scope);
    if (!lampiranEl) {
      throw new Error('Bagian Lampiran yang dipilih belum tersedia di layar.');
    }
    const canvas = await captureFragmentToCanvas(html2canvas, () => {
      const clone = lampiranEl.cloneNode(true) as HTMLElement;
      return [clone];
    });
    appendCanvasToPdf(pdf, canvas, { startOnNewPage: false, fitSinglePageIfClose: true });
  } else {
    const fullDoc = document.getElementById('full-document-container');
    if (!fullDoc) {
      throw new Error('Dokumen Modul Ajar belum tampil di layar.');
    }

    // 1. Capture Modul Ajar Inti (A–F)
    const coreCanvas = await captureFragmentToCanvas(html2canvas, () => {
      const clone = fullDoc.cloneNode(true) as HTMLElement;
      clone.querySelector('#sec-lampiran')?.remove();
      return [clone];
    });
    appendCanvasToPdf(pdf, coreCanvas, { startOnNewPage: false });

    // 2. Capture each Lampiran 1–9 cleanly starting on its own A4 page
    const lampiranNodes = Array.from(
      fullDoc.querySelectorAll<HTMLElement>('#sec-lampiran .lampiran-page'),
    );
    const lampiranHeader = fullDoc.querySelector<HTMLElement>('#sec-lampiran-header');

    for (let idx = 0; idx < lampiranNodes.length; idx += 1) {
      const lampNode = lampiranNodes[idx];
      const canvas = await captureFragmentToCanvas(html2canvas, () => {
        const items: HTMLElement[] = [];
        if (idx === 0 && lampiranHeader) {
          items.push(lampiranHeader.cloneNode(true) as HTMLElement);
        }
        items.push(lampNode.cloneNode(true) as HTMLElement);
        return items;
      });
      appendCanvasToPdf(pdf, canvas, { startOnNewPage: true, fitSinglePageIfClose: true });
    }
  }

  const pdfBlob = pdf.output('blob');
  triggerBlobDownload(pdfBlob, fileName);
  return fileName;
}

export async function downloadElementAsPdf(
  element: HTMLElement,
  baseName: string,
): Promise<string> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro'),
  ]);

  const fileName = `${sanitizeFileSlug(baseName)}.pdf`;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const canvas = await captureFragmentToCanvas(html2canvas, () => [
    element.cloneNode(true) as HTMLElement,
  ]);
  appendCanvasToPdf(pdf, canvas, { startOnNewPage: false });

  const pdfBlob = pdf.output('blob');
  triggerBlobDownload(pdfBlob, fileName);
  return fileName;
}
