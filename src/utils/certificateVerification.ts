export interface CertificateVerificationInput {
  schoolName: string;
  studentName: string;
  nis?: string;
  rank: 1 | 2 | 3;
  score: number;
  quizTitle: string;
  mapel: string;
  kelas: string;
  semester: string;
  tahunPelajaran: string;
  nomorSertifikat?: string;
}

const CODE39_PATTERNS: Record<string, string> = {
  '0': 'nnnwwnwnn',
  '1': 'wnnwnnnnw',
  '2': 'nnwwnnnnw',
  '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn',
  '6': 'nnwwwnnnn',
  '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn',
  '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw',
  B: 'nnwnnwnnw',
  C: 'wnwnnwnnn',
  D: 'nnnnwwnnw',
  E: 'wnnnwwnnn',
  F: 'nnwnwwnnn',
  G: 'nnnnnwwnw',
  H: 'wnnnnwwnn',
  I: 'nnwnnwwnn',
  J: 'nnnnwwwnn',
  K: 'wnnnnnnww',
  L: 'nnwnnnnww',
  M: 'wnwnnnnwn',
  N: 'nnnnwnnww',
  O: 'wnnnwnnwn',
  P: 'nnwnwnnwn',
  Q: 'nnnnnnwww',
  R: 'wnnnnnwwn',
  S: 'nnwnnnwwn',
  T: 'nnnnwnwwn',
  U: 'wwnnnnnnw',
  V: 'nwwnnnnnw',
  W: 'wwwnnnnnn',
  X: 'nwnnwnnnw',
  Y: 'wwnnwnnnn',
  Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw',
  '.': 'wwnnnnwnn',
  ' ': 'nwwnnnwnn',
  '*': 'nwnnwnwnn',
};

function fnv1aHex6(raw: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
}

export function buildCertificateVerificationCode(params: CertificateVerificationInput): string {
  const scorePart = String(Math.round(Number(params.score) || 0)).padStart(2, '0');
  const seed = [
    params.schoolName.trim().toUpperCase(),
    params.studentName.trim().toUpperCase(),
    (params.nis || '').trim().toUpperCase(),
    String(params.rank),
    String(params.score),
    params.mapel.trim().toUpperCase(),
    params.kelas.trim().toUpperCase(),
    params.tahunPelajaran.trim(),
    (params.nomorSertifikat || '').trim().toUpperCase(),
  ].join('|');
  const checksum = fnv1aHex6(seed);
  return `ID-${params.rank}-${scorePart}-${checksum}`;
}

export function buildCertificateQrPayload(params: CertificateVerificationInput): string {
  const code = buildCertificateVerificationCode(params);
  const semesterText = params.semester === '2' ? 'Semester 2 (Genap)' : 'Semester 1 (Ganjil)';
  const lines = [
    'VERIFIKASI IDENTITAS & SERTIFIKAT SISWA',
    `Kode: ${code}`,
    `Nama: ${params.studentName}`,
    `NIS/NISN: ${params.nis?.trim() || '-'}`,
    `Peringkat: ${params.rank} (Skor ${params.score})`,
    `Kuis: ${params.quizTitle}`,
    `Mapel: ${params.mapel} | ${params.kelas} (${semesterText})`,
    `Tahun: ${params.tahunPelajaran}`,
    `Sekolah: ${params.schoolName}`,
  ];
  if (params.nomorSertifikat?.trim()) {
    lines.push(`No. Sertifikat: ${params.nomorSertifikat.trim()}`);
  }
  return lines.join('\n');
}

export interface Code39Bar {
  x: number;
  width: number;
}

export function encodeCode39Bars(rawText: string): { bars: Code39Bar[]; totalWidth: number } {
  const sanitized = `*${rawText
    .toUpperCase()
    .replace(/[^0-9A-Z\-. ]/g, '-')}%*`.replace('%*', '*');

  const bars: Code39Bar[] = [];
  let cursor = 0;
  const narrow = 1;
  const wide = 2.6;

  for (let c = 0; c < sanitized.length; c += 1) {
    const ch = sanitized[c];
    const pattern = CODE39_PATTERNS[ch] || CODE39_PATTERNS['-'];
    for (let i = 0; i < pattern.length; i += 1) {
      const w = pattern[i] === 'w' ? wide : narrow;
      if (i % 2 === 0) {
        bars.push({ x: cursor, width: w });
      }
      cursor += w;
    }
    cursor += narrow; // inter-character gap
  }

  return { bars, totalWidth: cursor };
}
