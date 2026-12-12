const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

export function isSafeImageDataUrl(value?: string | null): value is string {
  if (!value || typeof value !== 'string') return false;
  return SAFE_IMAGE_DATA_URL_RE.test(value.trim());
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Format gambar tidak dapat diproses.'));
    el.src = src;
  });
}

function estimateGlobalPaperLuminance(data: Uint8ClampedArray, totalPixels: number): number {
  const hist = new Uint32Array(256);
  let opaqueCount = 0;
  for (let i = 0; i < totalPixels; i++) {
    const idx = i * 4;
    if (data[idx + 3] < 20) continue;
    const lum = clampByte(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
    hist[lum]++;
    opaqueCount++;
  }
  if (opaqueCount === 0) return 245;

  const target = Math.floor(opaqueCount * 0.88);
  let acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= target) {
      return Math.max(120, v);
    }
  }
  return 245;
}

interface LocalPaperEstimate {
  lum: Float32Array;
  r: Uint8ClampedArray;
  g: Uint8ClampedArray;
  b: Uint8ClampedArray;
  chroma: Float32Array;
}

function computeLocalPaperMap(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  globalPaperLum: number,
): LocalPaperEstimate {
  const total = width * height;
  const lumGrid = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    if (data[idx + 3] < 20) {
      lumGrid[i] = 255;
    } else {
      lumGrid[i] = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    }
  }

  // Wide morphological dilation radius handles dark shadows, thick stamps & broad strokes
  const r = 28;
  const horizIdx = new Int32Array(total);
  const horizVal = new Float32Array(total);
  for (let y = 0; y < height; y++) {
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      let maxVal = -1;
      let maxPos = rowOff + x;
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(width - 1, x + r);
      for (let kx = x0; kx <= x1; kx += 2) {
        const pos = rowOff + kx;
        const v = lumGrid[pos];
        if (v > maxVal) {
          maxVal = v;
          maxPos = pos;
        }
      }
      horizVal[rowOff + x] = maxVal;
      horizIdx[rowOff + x] = maxPos;
    }
  }

  const outLum = new Float32Array(total);
  const outR = new Uint8ClampedArray(total);
  const outG = new Uint8ClampedArray(total);
  const outB = new Uint8ClampedArray(total);
  const outChroma = new Float32Array(total);
  const floorPaper = Math.min(150, globalPaperLum * 0.68);

  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(height - 1, y + r);
    for (let x = 0; x < width; x++) {
      let maxVal = -1;
      let bestSource = y * width + x;
      for (let ky = y0; ky <= y1; ky += 2) {
        const idx2 = ky * width + x;
        const v = horizVal[idx2];
        if (v > maxVal) {
          maxVal = v;
          bestSource = horizIdx[idx2];
        }
      }
      const p = y * width + x;
      const clampedLum = Math.max(floorPaper, maxVal);
      outLum[p] = clampedLum;
      const srcByte = bestSource * 4;
      if (data[srcByte + 3] < 20) {
        outR[p] = 255;
        outG[p] = 255;
        outB[p] = 255;
        outChroma[p] = 0;
      } else {
        const pr = data[srcByte];
        const pg = data[srcByte + 1];
        const pb = data[srcByte + 2];
        outR[p] = pr;
        outG[p] = pg;
        outB[p] = pb;
        outChroma[p] = Math.max(pr, pg, pb) - Math.min(pr, pg, pb);
      }
    }
  }
  return { lum: outLum, r: outR, g: outG, b: outB, chroma: outChroma };
}

function despeckleAlpha(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  minDustSize: number,
  smudgeSizeCutoff: number,
  ghostCutoff: number,
): void {
  const total = width * height;

  // Pass 1: Remove translucent haze / faint halo pixels isolated from solid ink
  const alphaCopy = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    alphaCopy[i] = data[i * 4 + 3];
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const a = alphaCopy[p];
      if (a === 0 || a >= ghostCutoff) continue;

      let nearStrong = false;
      for (let dy = -2; dy <= 2 && !nearStrong; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          if (alphaCopy[ny * width + nx] >= 160) {
            nearStrong = true;
            break;
          }
        }
      }
      if (!nearStrong) {
        data[p * 4 + 3] = 0;
      }
    }
  }

  // Pass 2: Connected-component analysis — remove dust specks, faint smudges & stray edge stains
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);

  interface CompInfo {
    pixels: number[];
    meanAlpha: number;
    maxAlpha: number;
    cx: number;
    cy: number;
  }

  const components: CompInfo[] = [];

  for (let start = 0; start < total; start++) {
    if (visited[start] || data[start * 4 + 3] < 24) continue;

    let qHead = 0;
    let qTail = 0;
    queue[qTail++] = start;
    visited[start] = 1;
    const pixels: number[] = [];
    let alphaSum = 0;
    let maxAlpha = 0;
    let sumX = 0;
    let sumY = 0;

    while (qHead < qTail) {
      const curr = queue[qHead++];
      pixels.push(curr);
      const a = data[curr * 4 + 3];
      alphaSum += a;
      if (a > maxAlpha) maxAlpha = a;

      const x = curr % width;
      const y = (curr - x) / width;
      sumX += x;
      sumY += y;

      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const np = ny * width + nx;
          if (!visited[np] && data[np * 4 + 3] >= 24) {
            visited[np] = 1;
            queue[qTail++] = np;
          }
        }
      }
    }

    components.push({
      pixels,
      meanAlpha: alphaSum / pixels.length,
      maxAlpha,
      cx: sumX / pixels.length,
      cy: sumY / pixels.length,
    });
  }

  if (components.length === 0) return;

  // Find dominant ink centroid (weighted by solid pixels) to catch stray corner stains
  let mainSumX = 0;
  let mainSumY = 0;
  let mainWeight = 0;
  let largestSize = 0;
  for (const c of components) {
    if (c.pixels.length > largestSize) largestSize = c.pixels.length;
    if (c.pixels.length >= 25 && c.meanAlpha >= 110) {
      mainSumX += c.cx * c.pixels.length;
      mainSumY += c.cy * c.pixels.length;
      mainWeight += c.pixels.length;
    }
  }
  const hasCore = mainWeight > 0 && largestSize > 60;
  const coreX = hasCore ? mainSumX / mainWeight : width / 2;
  const coreY = hasCore ? mainSumY / mainWeight : height / 2;

  for (const c of components) {
    const area = c.pixels.length;
    const isTinyDust = area <= minDustSize;
    const isFaintSmudge = area <= smudgeSizeCutoff && c.meanAlpha < 170;
    const isWeakArtifact = area <= smudgeSizeCutoff * 2 && c.maxAlpha < 155;

    // Stray spot touching or near photo border far from main body
    const nearBorder =
      c.cx < width * 0.03 ||
      c.cx > width * 0.97 ||
      c.cy < height * 0.03 ||
      c.cy > height * 0.97;
    const distFromCore = Math.hypot((c.cx - coreX) / Math.max(1, width), (c.cy - coreY) / Math.max(1, height));
    const isEdgeStain = hasCore && nearBorder && distFromCore > 0.42 && area < Math.max(40, largestSize * 0.02);

    if (isTinyDust || isFaintSmudge || isWeakArtifact || isEdgeStain) {
      for (let k = 0; k < area; k++) {
        data[c.pixels[k] * 4 + 3] = 0;
      }
    }
  }
}

function autoCropCanvas(canvas: HTMLCanvasElement, pad = 6): string {
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas.toDataURL('image/png');
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 22) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return canvas.toDataURL('image/png');
  }

  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cropW;
  outCanvas.height = cropH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return canvas.toDataURL('image/png');
  outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  return outCanvas.toDataURL('image/png');
}

export async function cleanImageDataUrl(
  sourceDataUrl: string,
  kind: 'signature' | 'stamp',
  cleanliness = 72,
): Promise<string> {
  const img = await loadImage(sourceDataUrl);
  const maxW = kind === 'stamp' ? 480 : 920;
  const maxH = kind === 'stamp' ? 480 : 420;
  const scale = Math.min(1, maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser tidak mendukung kanvas gambar.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const totalPixels = width * height;

  const cNorm = Math.max(0, Math.min(100, cleanliness)) / 100;
  const globalPaperLum = estimateGlobalPaperLuminance(data, totalPixels);
  const localPaper = computeLocalPaperMap(data, width, height, globalPaperLum);

  // Per-pixel normalized ink strength signal (invariant to paper tint & uneven camera exposure)
  const signalMap = new Float32Array(totalPixels);
  const hist = new Uint32Array(256);
  let opaqueCount = 0;

  for (let p = 0; p < totalPixels; p++) {
    const idx = p * 4;
    const a = data[idx + 3];
    if (a < 18) {
      signalMap[p] = 0;
      continue;
    }

    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);

    const pLum = localPaper.lum[p];
    const pR = localPaper.r[p];
    const pG = localPaper.g[p];
    const pB = localPaper.b[p];

    // Normalized darkness drop relative to smooth local paper
    const lumDropNorm = Math.max(0, pLum - lum) / Math.max(95, pLum);
    // Max channel drop catches vibrant blue/purple/red ink even when overall luminance stays mid-high
    const maxChanDrop = Math.max(pR - r, pG - g, pB - b) / Math.max(95, pLum);
    // Excess chroma beyond ambient paper warm/cool cast
    const chromaExcess = Math.max(0, chroma - localPaper.chroma[p] * 0.9) / 255;

    const combined =
      kind === 'stamp'
        ? Math.max(lumDropNorm * 0.96, maxChanDrop * 1.12, chromaExcess * 1.15)
        : Math.max(lumDropNorm * 1.14, maxChanDrop * 1.12, chromaExcess * 0.92);

    signalMap[p] = combined;
    const bin = Math.min(255, Math.max(0, Math.round(combined * 255)));
    hist[bin]++;
    opaqueCount++;
  }

  // Estimate ambient paper noise ceiling from lower 75% of opaque pixels (guaranteed paper background)
  let noiseFloorNorm = 0.12;
  if (opaqueCount > 0) {
    const target75 = Math.floor(opaqueCount * 0.75);
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= target75) {
        noiseFloorNorm = i / 255;
        break;
      }
    }
  }

  // Compute adaptive threshold via Otsu's between-class variance
  let otsuBin = 40;
  if (opaqueCount > 0) {
    let totalMean = 0;
    for (let i = 0; i < 256; i++) totalMean += i * hist[i];

    let sumB = 0;
    let wB = 0;
    let maxVar = -1;
    for (let t = 16; t <= 115; t++) {
      wB += hist[t];
      if (wB === 0) continue;
      const wF = opaqueCount - wB;
      if (wF === 0) break;
      sumB += t * hist[t];
      const mB = sumB / wB;
      const mF = (totalMean - sumB) / wF;
      const betweenVar = wB * wF * (mB - mF) * (mB - mF);
      if (betweenVar > maxVar) {
        maxVar = betweenVar;
        otsuBin = t;
      }
    }
  }

  // Keep thin pen hairlines intact while cutting all paper noise cleanly
  const noiseCutoff = Math.min(0.24, Math.max(0.11, noiseFloorNorm + 0.065));
  const minFloor = kind === 'stamp' ? 0.13 + cNorm * 0.1 : Math.max(noiseCutoff, 0.12 + cNorm * 0.08);
  const maxCeil = kind === 'stamp' ? 0.31 + cNorm * 0.08 : 0.25 + cNorm * 0.07;
  const otsuNorm = otsuBin / 255;
  const cutLow = Math.max(minFloor, Math.min(maxCeil, otsuNorm * (0.64 + cNorm * 0.24)));
  const cutHigh = Math.min(0.55, cutLow + (kind === 'stamp' ? 0.085 : 0.055));

  for (let p = 0; p < totalPixels; p++) {
    const idx = p * 4;
    const a = data[idx + 3];
    if (a < 18) {
      data[idx + 3] = 0;
      continue;
    }

    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const pR = Math.max(120, localPaper.r[p]);
    const pG = Math.max(120, localPaper.g[p]);
    const pB = Math.max(120, localPaper.b[p]);
    const sig = signalMap[p];

    if (sig <= cutLow) {
      data[idx + 3] = 0;
      continue;
    }

    let nextAlpha = a;
    if (sig < cutHigh) {
      const t = (sig - cutLow) / Math.max(0.025, cutHigh - cutLow);
      // Firm anti-aliased edge ramp so thin TTD pen lines look bold and unbroken
      const smooth = t * t * (3 - 2 * t);
      const boosted = kind === 'signature' ? Math.pow(smooth, 0.65) : Math.pow(smooth, 0.8);
      nextAlpha = Math.round(a * boosted);
    } else {
      // Solid, crisp ink opacity
      nextAlpha = 255;
    }

    if (nextAlpha <= 20) {
      data[idx + 3] = 0;
      continue;
    }

    // Color decontamination for edge pixels + optical Beer-Lambert ink deepening relative to paper
    const alphaRatio = nextAlpha / 255;
    let outR = r;
    let outG = g;
    let outB = b;

    if (alphaRatio < 0.96) {
      const denom = Math.max(0.32, alphaRatio);
      const bgMix = 1 - alphaRatio;
      outR = (r - bgMix * pR) / denom;
      outG = (g - bgMix * pG) / denom;
      outB = (b - bgMix * pB) / denom;
    }

    // Deepen ink transmittance against paper tint so black/blue pen & stamps look crisp, clear & rich
    const gamma = kind === 'signature' ? 1.55 : 1.25;
    const relR = Math.max(0, Math.min(1, outR / pR));
    const relG = Math.max(0, Math.min(1, outG / pG));
    const relB = Math.max(0, Math.min(1, outB / pB));

    const targetWhite = kind === 'signature' ? 230 : 242;
    data[idx] = clampByte(Math.pow(relR, gamma) * targetWhite);
    data[idx + 1] = clampByte(Math.pow(relG, gamma) * targetWhite);
    data[idx + 2] = clampByte(Math.pow(relB, gamma) * targetWhite);
    data[idx + 3] = nextAlpha;
  }

  const minDust = kind === 'signature' ? Math.round(5 + cNorm * 4) : Math.round(6 + cNorm * 8);
  const smudgeCut = Math.round(16 + cNorm * 22);
  const ghostCut = Math.round(65 + cNorm * 40);
  despeckleAlpha(data, width, height, minDust, smudgeCut, ghostCut);
  ctx.putImageData(imageData, 0, 0);

  return autoCropCanvas(canvas, 6);
}

export async function readImageFileAsPngDataUrl(
  file: File,
  kind: 'signature' | 'stamp',
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Silakan pilih berkas gambar (PNG, JPG, JPEG, atau WebP).');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Ukuran gambar terlalu besar (maksimal 10 MB).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await loadImage(rawDataUrl);
  const maxW = kind === 'stamp' ? 480 : 920;
  const maxH = kind === 'stamp' ? 480 : 420;
  const scale = Math.min(1, maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser tidak mendukung kanvas gambar.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/png');
}

export async function processSignatureOrStampFile(
  file: File,
  kind: 'signature' | 'stamp',
  cleanliness = 72,
): Promise<string> {
  const rawPng = await readImageFileAsPngDataUrl(file, kind);
  return cleanImageDataUrl(rawPng, kind, cleanliness);
}

export async function tidyImageDataUrl(
  sourceDataUrl: string,
  kind: 'signature' | 'stamp',
): Promise<string> {
  // Re-run clean pass at slightly firmer level first to eliminate lingering smudges/halo, then sharpen edges
  const cleaned = await cleanImageDataUrl(sourceDataUrl, kind, 78);
  const img = await loadImage(cleaned);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return cleaned;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 48) {
      data[i + 3] = 0;
    } else if (a > 125) {
      data[i + 3] = Math.min(255, Math.round(a * 1.18));
    }
  }
  despeckleAlpha(data, canvas.width, canvas.height, 14, 34, 95);
  ctx.putImageData(imageData, 0, 0);
  return autoCropCanvas(canvas, 4);
}

export async function recolorImageDataUrl(
  sourceDataUrl: string,
  hexColor: string,
): Promise<string> {
  const cleanHex = hexColor.replace('#', '');
  const targetR = parseInt(cleanHex.slice(0, 2), 16) || 15;
  const targetG = parseInt(cleanHex.slice(2, 4), 16) || 23;
  const targetB = parseInt(cleanHex.slice(4, 6), 16) || 42;

  const img = await loadImage(sourceDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return sourceDataUrl;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 10) continue;
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    const toneBoost = 0.85 + (1 - lum) * 0.2;
    data[i] = clampByte(targetR * toneBoost);
    data[idxSafe(i, 1)] = clampByte(targetG * toneBoost);
    data[idxSafe(i, 2)] = clampByte(targetB * toneBoost);
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

function idxSafe(base: number, offset: number): number {
  return base + offset;
}
