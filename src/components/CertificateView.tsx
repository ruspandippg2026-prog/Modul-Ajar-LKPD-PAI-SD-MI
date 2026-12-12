import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Award,
  CloudUpload,
  Crown,
  Download,
  ExternalLink,
  Loader2,
  Medal,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import type {
  ClassAttendanceState,
  GeneratedModuleContent,
  ModuleFormInput,
  QuizCertificateState,
  QuizScoreEntry,
} from '../types/module';
import {
  buildCertificateQrPayload,
  buildCertificateVerificationCode,
  encodeCode39Bars,
  type CertificateVerificationInput,
} from '../utils/certificateVerification';
import { downloadCertificatePng, type TopRank } from '../utils/exportCertificatePng';
import { isSafeImageDataUrl } from '../utils/imageBackgroundRemover';
import { buildUnifiedMediaCtx, type MediaAttendanceStudent } from '../utils/moduleMediaCtx';

export interface MediaQuizScorePayload {
  nama: string;
  skor: number;
  level?: string;
}

interface CertificateViewProps {
  authToken: string;
  input: ModuleFormInput;
  content?: GeneratedModuleContent | null;
  attendanceStudents?: MediaAttendanceStudent[];
  onNotify: (msg: string) => void;
  onBackToMedia?: () => void;
  mediaQuizScores?: MediaQuizScorePayload[];
  latestQuizAttempt?: (MediaQuizScorePayload & { token: number }) | null;
  mediaSid?: string | null;
  onSidChange?: (sid: string) => void;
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

const RANK_CONFIG: Record<
  TopRank,
  {
    title: string;
    subtitle: string;
    predicate: string;
    roman: string;
    cardClass: string;
    rankInkClass: string;
    medalName: string;
  }
> = {
  1: {
    title: 'Peringkat 1',
    subtitle: 'Nilai Terbaik I · Predikat Emas',
    predicate: 'PREDIKAT EMAS · TERBAIK I',
    roman: 'I',
    cardClass: 'bg-gradient-to-br from-[#FCF9F0] via-[#FAF4E4] to-[#F3E7C9] border-[#C9A24D]/70',
    rankInkClass: 'text-[#8C6214]',
    medalName: 'Emas',
  },
  2: {
    title: 'Peringkat 2',
    subtitle: 'Nilai Terbaik II · Predikat Perak',
    predicate: 'PREDIKAT PERAK · TERBAIK II',
    roman: 'II',
    cardClass: 'bg-gradient-to-br from-[#FAFBFD] via-[#F1F5F9] to-[#E2E8F0] border-slate-300',
    rankInkClass: 'text-slate-700',
    medalName: 'Perak',
  },
  3: {
    title: 'Peringkat 3',
    subtitle: 'Nilai Terbaik III · Predikat Perunggu',
    predicate: 'PREDIKAT PERUNGGU · TERBAIK III',
    roman: 'III',
    cardClass: 'bg-gradient-to-br from-[#FDF8F3] via-[#F9EDE2] to-[#F2DCC8] border-[#C07A4B]/60',
    rankInkClass: 'text-[#8B4513]',
    medalName: 'Perunggu',
  },
};

const CertificateCornerFiligree: React.FC<{ position: 'tl' | 'tr' | 'bl' | 'br' }> = ({ position }) => {
  const transformMap = {
    tl: '',
    tr: 'scale(-1, 1)',
    bl: 'scale(1, -1)',
    br: 'scale(-1, -1)',
  };
  const posClassMap = {
    tl: 'top-3 left-3',
    tr: 'top-3 right-3',
    bl: 'bottom-3 left-3',
    br: 'bottom-3 right-3',
  };
  return (
    <svg
      viewBox="0 0 96 96"
      aria-hidden="true"
      className={`pointer-events-none absolute ${posClassMap[position]} w-14 h-14 sm:w-20 sm:h-20`}
      style={{ transform: transformMap[position] }}
    >
      <path
        d="M4 4 L58 4 M4 4 L4 58"
        stroke="#0C3B2E"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="square"
      />
      <path
        d="M11 11 L46 11 M11 11 L11 46"
        stroke="#B68A35"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M11 26 C22 26 26 22 26 11"
        stroke="#B68A35"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M16 38 C30 35 35 30 38 16"
        stroke="#0C3B2E"
        strokeWidth="1"
        strokeOpacity="0.65"
        fill="none"
      />
      <circle cx="11" cy="11" r="2.6" fill="#B68A35" />
      <polygon points="28,18 32,22 28,26 24,22" fill="#B68A35" fillOpacity="0.85" />
      <circle cx="48" cy="11" r="1.6" fill="#0C3B2E" />
      <circle cx="11" cy="48" r="1.6" fill="#0C3B2E" />
    </svg>
  );
};

const InstitutionalCrest: React.FC = () => (
  <svg
    viewBox="0 0 120 48"
    aria-hidden="true"
    className="w-24 sm:w-28 h-10 sm:h-11 mx-auto"
  >
    {/* Left & right laurel arcs */}
    <path
      d="M14 27 C24 31, 36 28, 43 22 M18 21 C26 24, 35 22, 41 18"
      stroke="#B68A35"
      strokeWidth="1.3"
      fill="none"
      strokeLinecap="round"
    />
    <path
      d="M106 27 C96 31, 84 28, 77 22 M102 21 C94 24, 85 22, 79 18"
      stroke="#B68A35"
      strokeWidth="1.3"
      fill="none"
      strokeLinecap="round"
    />
    {/* 8-point Rub el Hizb geometric emblem */}
    <g transform="translate(60 22)">
      <rect
        x="-10"
        y="-10"
        width="20"
        height="20"
        fill="#FCF9F2"
        stroke="#0C3B2E"
        strokeWidth="1.4"
      />
      <rect
        x="-10"
        y="-10"
        width="20"
        height="20"
        transform="rotate(45)"
        fill="none"
        stroke="#B68A35"
        strokeWidth="1.4"
      />
      <circle cx="0" cy="0" r="4.5" fill="#0C3B2E" />
      <circle cx="0" cy="0" r="2" fill="#D4AF37" />
    </g>
  </svg>
);

const ArchivalRadialWatermark: React.FC = () => (
  <svg
    viewBox="0 0 260 260"
    aria-hidden="true"
    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-80 sm:h-80 opacity-[0.065]"
  >
    <circle cx="130" cy="130" r="118" fill="none" stroke="#0C3B2E" strokeWidth="1.2" />
    <circle cx="130" cy="130" r="102" fill="none" stroke="#B68A35" strokeWidth="1" strokeDasharray="4 4" />
    <rect x="52" y="52" width="156" height="156" fill="none" stroke="#0C3B2E" strokeWidth="1" />
    <rect
      x="52"
      y="52"
      width="156"
      height="156"
      transform="rotate(45 130 130)"
      fill="none"
      stroke="#B68A35"
      strokeWidth="1"
    />
    <circle cx="130" cy="130" r="46" fill="none" stroke="#0C3B2E" strokeWidth="0.9" />
  </svg>
);

const CertificateVerificationBarcode: React.FC<{
  verificationInput: CertificateVerificationInput;
}> = ({ verificationInput }) => {
  const { code, qrSize, qrRects, linearBars, linearWidth } = useMemo(() => {
    const verificationCode = buildCertificateVerificationCode(verificationInput);
    const qrPayload = buildCertificateQrPayload(verificationInput);
    const qr = QRCode.create(qrPayload, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const rects: Array<{ x: number; y: number }> = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (qr.modules.get(r, c)) {
          rects.push({ x: c, y: r });
        }
      }
    }
    const { bars, totalWidth } = encodeCode39Bars(verificationCode);
    return {
      code: verificationCode,
      qrSize: size,
      qrRects: rects,
      linearBars: bars,
      linearWidth: totalWidth,
    };
  }, [verificationInput]);

  return (
    <div className="flex flex-col items-center justify-end text-center gap-1.5 pb-0.5 select-none">
      <div className="inline-flex items-center gap-1 text-[9px] font-bold tracking-[0.14em] uppercase text-[#0C3B2E]">
        <ShieldCheck className="w-3 h-3 text-[#B68A35]" />
        <span>Verifikasi Identitas Siswa</span>
      </div>

      <div className="p-1.5 bg-[#FFFDF8] border border-[#B68A35]/80 rounded-sm shadow-xs">
        <svg
          viewBox={`-2 -2 ${qrSize + 4} ${qrSize + 4}`}
          className="w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] block"
          role="img"
          aria-label={`QR Verifikasi Identitas ${verificationInput.studentName}`}
        >
          <rect x="-2" y="-2" width={qrSize + 4} height={qrSize + 4} fill="#FFFDF8" />
          {qrRects.map((cell, idx) => (
            <rect
              key={idx}
              x={cell.x}
              y={cell.y}
              width={1}
              height={1}
              fill="#092D23"
            />
          ))}
        </svg>
      </div>

      <div className="px-1.5 py-0.5 bg-[#FFFDF8] border border-[#0C3B2E]/20 rounded-sm">
        <svg
          viewBox={`0 0 ${linearWidth} 18`}
          className="w-32 sm:w-36 h-[18px] block"
          preserveAspectRatio="none"
          role="img"
          aria-label={`Barcode ${code}`}
        >
          {linearBars.map((bar, idx) => (
            <rect
              key={idx}
              x={bar.x}
              y={0}
              width={bar.width}
              height={18}
              fill="#092D23"
            />
          ))}
        </svg>
      </div>

      <p className="text-[10px] font-mono font-bold text-[#092D23] tracking-wider tabular-nums leading-none">
        {code}
      </p>
      <span className="text-[8.5px] font-medium tracking-[0.08em] uppercase text-[#6B6459] leading-none">
        Pindai Cek Data Siswa
      </span>
    </div>
  );
};

function buildInitialPreviewEntries(scores?: MediaQuizScorePayload[]): QuizScoreEntry[] {
  const seeded: QuizScoreEntry[] = [];
  const seen = new Set<string>();
  if (Array.isArray(scores)) {
    scores.forEach((s, idx) => {
      const cleanName = (s.nama || '').trim();
      if (!cleanName || seen.has(cleanName.toLowerCase())) return;
      seen.add(cleanName.toLowerCase());
      const rawScore = Number(s.skor);
      const skor = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100))
        : 0;
      seeded.push({
        id: `media_seed_${idx}_${Date.now()}`,
        nama: cleanName,
        nis: '',
        skor,
        catatan: s.level ? `Level ${s.level}` : 'Rekap Kuis Media',
      });
    });
  }
  const defaults: Array<{ nama: string; skor: number }> = [
    { nama: 'Ahmad Fauzan', skor: 98 },
    { nama: 'Siti Aisyah', skor: 95 },
    { nama: 'Muhammad Rizky', skor: 90 },
  ];
  for (let i = 0; seeded.length < 3 && i < defaults.length; i += 1) {
    const candidate = defaults[i];
    if (!seen.has(candidate.nama.toLowerCase())) {
      seen.add(candidate.nama.toLowerCase());
      seeded.push({
        id: `preview_seed_${i + 1}`,
        nama: candidate.nama,
        nis: '',
        skor: candidate.skor,
        catatan: 'Contoh Pratinjau',
      });
    }
  }
  return seeded;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  authToken,
  input,
  content,
  attendanceStudents,
  onNotify,
  onBackToMedia,
  mediaQuizScores,
  latestQuizAttempt,
  mediaSid,
  onSidChange,
}) => {
  const defaultJudul = `Kuis Evaluasi ${input.materiPokok}`;
  const [state, setState] = useState<QuizCertificateState>(() => ({
    kelas: input.kelas,
    semester: input.semester,
    mapel: input.mapel,
    tahunPelajaran: input.tahunPelajaran,
    judulQuis: defaultJudul,
    tanggalTerbit: input.kotaTanggal,
    nomorAwal: '',
    entries: buildInitialPreviewEntries(mediaQuizScores),
  }));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importingRoster, setImportingRoster] = useState(false);
  const [downloadingRank, setDownloadingRank] = useState<TopRank | null>(null);

  // Add student quiz score form
  const [newNama, setNewNama] = useState('');
  const [newNis, setNewNis] = useState('');
  const [newSkor, setNewSkor] = useState('95');
  const [newCatatan, setNewCatatan] = useState('');

  // Bulk import text
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  // Filter screen preview ('all' | 1 | 2 | 3)
  const [previewFilter, setPreviewFilter] = useState<'all' | TopRank>('all');
  const [isPreviewSeed, setIsPreviewSeed] = useState(true);

  useEffect(() => {
    let active = true;
    const loadQuizCertificates = async () => {
      setLoading(true);
      try {
        const qs = new URLSearchParams({
          kelas: input.kelas,
          semester: input.semester,
          mapel: input.mapel,
          tahunPelajaran: input.tahunPelajaran,
        });
        const res = await fetch(`/api/quiz-certificates?${qs.toString()}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const data = await res.json();
        if (active && res.ok && data.certificateState) {
          const loaded = data.certificateState as QuizCertificateState;
          const hasSavedEntries = Array.isArray(loaded.entries) && loaded.entries.length > 0;
          setIsPreviewSeed(!hasSavedEntries);
          setState({
            ...loaded,
            judulQuis: loaded.judulQuis || `Kuis Evaluasi ${input.materiPokok}`,
            tanggalTerbit: loaded.tanggalTerbit || input.kotaTanggal,
            entries: hasSavedEntries
              ? loaded.entries
              : buildInitialPreviewEntries(mediaQuizScores),
          });
        }
      } catch {
        if (active) {
          setIsPreviewSeed(true);
          setState((prev) => ({
            ...prev,
            entries: prev.entries.length > 0 ? prev.entries : buildInitialPreviewEntries(mediaQuizScores),
          }));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadQuizCertificates();
    return () => {
      active = false;
    };
  }, [authToken, input.kelas, input.semester, input.mapel, input.tahunPelajaran, input.materiPokok, input.kotaTanggal]);

  useEffect(() => {
    if (!loading && isPreviewSeed && mediaQuizScores && mediaQuizScores.length > 0) {
      setState((prev) => ({
        ...prev,
        entries: buildInitialPreviewEntries(mediaQuizScores),
      }));
    }
  }, [mediaQuizScores, loading, isPreviewSeed]);

  const [localSid, setLocalSid] = useState<string | null>(mediaSid ?? null);
  useEffect(() => {
    if (mediaSid) setLocalSid(mediaSid);
  }, [mediaSid]);

  const activeSid = localSid || mediaSid || null;
  const ignoreNextBroadcastRef = useRef(false);

  useEffect(() => {
    if (loading) return;
    const syncedPayload = {
      ...state,
      isPreviewSeed,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem('pai_media_cert_state', JSON.stringify(syncedPayload));
    } catch {
      // ignore storage quota errors
    }
    if (!ignoreNextBroadcastRef.current && typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel('pai_cert_sync');
        ch.postMessage({ type: 'CERT_STATE_SYNC', sid: activeSid || '', state: syncedPayload });
        ch.close();
      } catch {
        // ignore channel errors
      }
    }
    ignoreNextBroadcastRef.current = false;

    const timer = setTimeout(() => {
      const ctxPayload = buildUnifiedMediaCtx(input, content, attendanceStudents);
      fetch('/api/interactive-media-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ ctx: ctxPayload, state: syncedPayload }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (typeof data?.sid === 'string' && data.sid !== activeSid) {
            setLocalSid(data.sid);
            onSidChange?.(data.sid);
          }
        })
        .catch(() => {});
    }, 180);

    return () => clearTimeout(timer);
  }, [state, isPreviewSeed, loading, authToken, input, content, attendanceStudents, activeSid, onSidChange]);

  useEffect(() => {
    const applyIncomingExternalState = (incoming: Partial<QuizCertificateState> & { isPreviewSeed?: boolean }) => {
      if (!incoming || !Array.isArray(incoming.entries)) return;
      ignoreNextBroadcastRef.current = true;
      setIsPreviewSeed(Boolean(incoming.isPreviewSeed));
      setState((prev) => ({
        ...prev,
        judulQuis: typeof incoming.judulQuis === 'string' ? incoming.judulQuis : prev.judulQuis,
        tanggalTerbit: typeof incoming.tanggalTerbit === 'string' ? incoming.tanggalTerbit : prev.tanggalTerbit,
        nomorAwal: typeof incoming.nomorAwal === 'string' ? incoming.nomorAwal : prev.nomorAwal,
        entries: incoming.entries as QuizScoreEntry[],
      }));
    };

    const handleStorage = (ev: StorageEvent) => {
      if (ev.key === 'pai_media_cert_state' && ev.newValue) {
        try {
          applyIncomingExternalState(JSON.parse(ev.newValue));
        } catch {
          // ignore parse error
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel('pai_cert_sync');
        channel.onmessage = (ev: MessageEvent) => {
          const msg = ev.data as { type?: string; state?: Partial<QuizCertificateState> & { isPreviewSeed?: boolean } } | undefined;
          if (msg?.type === 'CERT_STATE_SYNC' && msg.state) {
            applyIncomingExternalState(msg.state);
          }
        };
      } catch {
        channel = null;
      }
    }

    const handleFocusPull = () => {
      if (!activeSid) return;
      fetch(`/api/interactive-media-snapshot/${encodeURIComponent(activeSid)}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.snapshot?.state) {
            applyIncomingExternalState(data.snapshot.state);
          }
        })
        .catch(() => {});
    };
    window.addEventListener('focus', handleFocusPull);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocusPull);
      channel?.close();
    };
  }, [activeSid]);

  const lastHandledTokenRef = useRef<number>(0);

  useEffect(() => {
    if (!latestQuizAttempt || latestQuizAttempt.token === lastHandledTokenRef.current) return;
    if (loading) return;
    lastHandledTokenRef.current = latestQuizAttempt.token;

    const cleanName = latestQuizAttempt.nama.trim();
    if (!cleanName) return;
    const rawScore = Number(latestQuizAttempt.skor);
    const cleanScore = Number.isFinite(rawScore)
      ? Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100))
      : 0;

    setState((prev) => {
      const existingIdx = prev.entries.findIndex(
        (e) => e.nama.trim().toLowerCase() === cleanName.toLowerCase(),
      );
      let nextEntries: QuizScoreEntry[];
      if (existingIdx >= 0) {
        nextEntries = prev.entries.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                skor: Math.max(item.skor, cleanScore),
                catatan: latestQuizAttempt.level
                  ? `Level ${latestQuizAttempt.level}`
                  : item.catatan,
              }
            : item,
        );
      } else {
        nextEntries = [
          ...prev.entries,
          {
            id: `qz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            nama: cleanName,
            nis: '',
            skor: cleanScore,
            catatan: latestQuizAttempt.level ? `Level ${latestQuizAttempt.level}` : '',
          },
        ];
      }
      const nextState = { ...prev, entries: nextEntries };
      void persistState(nextState, true);
      return nextState;
    });
  }, [latestQuizAttempt, loading]);

  const handleImportFromMediaScores = () => {
    if (!mediaQuizScores || mediaQuizScores.length === 0) {
      onNotify('Belum ada skor hasil kuis di Media Pembelajaran Interaktif.');
      return;
    }

    const existingNames = new Set(state.entries.map((e) => e.nama.trim().toLowerCase()));
    const mergedEntries: QuizScoreEntry[] = [...state.entries];
    let addedOrUpdated = 0;

    for (const row of mediaQuizScores) {
      const cleanName = (row.nama || '').trim();
      if (!cleanName) continue;
      const rawScore = Number(row.skor);
      const cleanScore = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100))
        : 0;

      const idx = mergedEntries.findIndex(
        (e) => e.nama.trim().toLowerCase() === cleanName.toLowerCase(),
      );
      if (idx >= 0) {
        if (cleanScore > mergedEntries[idx].skor) {
          mergedEntries[idx] = { ...mergedEntries[idx], skor: cleanScore };
          addedOrUpdated += 1;
        }
      } else if (!existingNames.has(cleanName.toLowerCase())) {
        existingNames.add(cleanName.toLowerCase());
        mergedEntries.push({
          id: `qz_${Date.now()}_${addedOrUpdated}_${Math.random().toString(36).slice(2, 5)}`,
          nama: cleanName,
          nis: '',
          skor: cleanScore,
          catatan: row.level ? `Level ${row.level}` : '',
        });
        addedOrUpdated += 1;
      }
    }

    if (addedOrUpdated === 0) {
      onNotify('Semua nilai kuis dari Media Pembelajaran Interaktif sudah masuk.');
      return;
    }

    const nextState: QuizCertificateState = {
      ...state,
      entries: mergedEntries,
    };
    setState(nextState);
    void persistState(nextState, true);
    onNotify(`${addedOrUpdated} data nilai kuis dari Media Pembelajaran Interaktif berhasil disinkronkan.`);
  };

  const sortedEntries = useMemo(() => {
    return [...state.entries].sort((a, b) => b.skor - a.skor);
  }, [state.entries]);

  const topThreeWinners = useMemo(() => {
    return ([1, 2, 3] as TopRank[])
      .map((rank) => {
        const entry = sortedEntries[rank - 1];
        return entry ? { rank, entry } : null;
      })
      .filter((item): item is { rank: TopRank; entry: QuizScoreEntry } => item !== null);
  }, [sortedEntries]);

  const persistState = async (nextState: QuizCertificateState, silent = false) => {
    setSaving(true);
    try {
      const res = await fetch('/api/quiz-certificates', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ certificateState: nextState }),
      });
      const data = await res.json();
      if (res.ok && data.certificateState) {
        setIsPreviewSeed(false);
        setState(data.certificateState);
        if (!silent) {
          onNotify('Data nilai kuis & sertifikat peringkat 1–3 berhasil disimpan.');
        }
      } else if (!silent) {
        onNotify(data.error || 'Gagal menyimpan data sertifikat kuis.');
      }
    } catch {
      if (!silent) onNotify('Terjadi gangguan jaringan saat menyimpan data sertifikat.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNama.trim()) return;
    const rawScore = Number(newSkor);
    const skor = Number.isFinite(rawScore)
      ? Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100))
      : 0;

    const entry: QuizScoreEntry = {
      id: `qz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      nama: newNama.trim(),
      nis: newNis.trim(),
      skor,
      catatan: newCatatan.trim(),
    };
    const nextState: QuizCertificateState = {
      ...state,
      entries: [...state.entries, entry],
    };
    setState(nextState);
    setNewNama('');
    setNewNis('');
    setNewSkor('90');
    setNewCatatan('');
    persistState(nextState, true);
  };

  const handleImportFromAttendance = async () => {
    setImportingRoster(true);
    try {
      const qs = new URLSearchParams({
        kelas: input.kelas,
        semester: input.semester,
        mapel: input.mapel,
        tahunPelajaran: input.tahunPelajaran,
      });
      const res = await fetch(`/api/attendance?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      const att = data?.attendance as ClassAttendanceState | undefined;
      if (!res.ok || !att || att.students.length === 0) {
        onNotify('Belum ada daftar siswa di menu Absensi Siswa untuk kelas ini.');
        return;
      }

      const existingNames = new Set(state.entries.map((e) => e.nama.trim().toLowerCase()));
      const newRows: QuizScoreEntry[] = att.students
        .filter((st) => !existingNames.has(st.nama.trim().toLowerCase()))
        .map((st, idx) => ({
          id: `qz_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
          nama: st.nama,
          nis: st.nis || '',
          skor: 0,
          catatan: '',
        }));

      if (newRows.length === 0) {
        onNotify('Seluruh siswa dari Absensi sudah masuk dalam daftar nilai kuis.');
        return;
      }

      const nextState: QuizCertificateState = {
        ...state,
        entries: [...state.entries, ...newRows],
      };
      setState(nextState);
      persistState(nextState, true);
      onNotify(`${newRows.length} siswa berhasil diambil dari Absensi. Silakan isi nilai kuis masing-masing.`);
    } catch {
      onNotify('Gagal mengambil data siswa dari Absensi.');
    } finally {
      setImportingRoster(false);
    }
  };

  const handleBulkImport = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const added: QuizScoreEntry[] = [];
    lines.forEach((line, idx) => {
      const parts = line.split(/[,\t|;]+/).map((p) => p.trim());
      const nama = parts[0];
      if (!nama) return;
      const rawScore = Number(parts[1] ?? '0');
      const skor = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100))
        : 0;
      const nis = parts[2] || '';
      added.push({
        id: `qz_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        nama,
        nis,
        skor,
        catatan: '',
      });
    });

    if (added.length === 0) return;
    const nextState: QuizCertificateState = {
      ...state,
      entries: [...state.entries, ...added],
    };
    setState(nextState);
    setBulkText('');
    setBulkOpen(false);
    persistState(nextState);
  };

  const handleScoreChange = (id: string, value: string) => {
    const num = Number(value);
    const skor = value === '' ? 0 : Number.isFinite(num) ? Math.max(0, Math.min(100, num)) : 0;
    setState((prev) => ({
      ...prev,
      entries: prev.entries.map((item) => (item.id === id ? { ...item, skor } : item)),
    }));
  };

  const handleDeleteEntry = (id: string) => {
    const nextState: QuizCertificateState = {
      ...state,
      entries: state.entries.filter((item) => item.id !== id),
    };
    setState(nextState);
    persistState(nextState, true);
  };

  const buildCertificateNumber = (rank: TopRank): string => {
    const base = state.nomorAwal.trim();
    if (!base) return '';
    return `${base} / Peringkat-${rank}`;
  };

  const handleDownloadPng = async (rank: TopRank, winner: QuizScoreEntry) => {
    setDownloadingRank(rank);
    try {
      await downloadCertificatePng({
        rank,
        winner,
        input,
        judulQuis: state.judulQuis,
        tanggalTerbit: state.tanggalTerbit || input.kotaTanggal,
        nomorSertifikat: buildCertificateNumber(rank),
      });
      onNotify(`Sertifikat Peringkat ${rank} (${winner.nama}) berhasil diunduh sebagai PNG.`);
    } catch {
      onNotify('Gagal mengekspor gambar sertifikat.');
    } finally {
      setDownloadingRank(null);
    }
  };

  const semesterLabel = input.semester === '1' ? 'Semester 1 (Ganjil)' : 'Semester 2 (Genap)';
  const hasHeadmasterSig = isSafeImageDataUrl(input.headmasterSignature);
  const hasStamp = isSafeImageDataUrl(input.schoolStamp);
  const hasTeacherSig = isSafeImageDataUrl(input.teacherSignature);
  const placements = input.signaturePlacements;

  const kepsekScale = Math.max(40, Math.min(200, placements?.headmasterSignature?.scale ?? 100)) / 100;
  const stampScale = Math.max(40, Math.min(200, placements?.schoolStamp?.scale ?? 100)) / 100;
  const teacherScale = Math.max(40, Math.min(200, placements?.teacherSignature?.scale ?? 100)) / 100;

  const kepsekOffsetX = placements?.headmasterSignature?.offsetX ?? 0;
  const kepsekOffsetY = placements?.headmasterSignature?.offsetY ?? 0;
  const stampOffsetX = placements?.schoolStamp?.offsetX ?? 0;
  const stampOffsetY = placements?.schoolStamp?.offsetY ?? 0;
  const teacherOffsetX = placements?.teacherSignature?.offsetX ?? 0;
  const teacherOffsetY = placements?.teacherSignature?.offsetY ?? 0;

  const certStampHeightPx = Math.round(74 * stampScale);
  const certKepsekHeightPx = Math.round(70 * kepsekScale);
  const certTeacherHeightPx = Math.round(70 * teacherScale);
  const certMaxOffsetY = Math.max(
    hasHeadmasterSig ? Math.abs(kepsekOffsetY) : 0,
    hasStamp ? Math.abs(stampOffsetY) : 0,
    hasTeacherSig ? Math.abs(teacherOffsetY) : 0,
  );
  const certSigRowMinHeight = Math.max(
    96,
    Math.max(
      hasStamp ? certStampHeightPx : 0,
      hasHeadmasterSig ? certKepsekHeightPx : 0,
      hasTeacherSig ? certTeacherHeightPx : 0,
    ) +
      certMaxOffsetY * 2 +
      16,
  );

  const stampStyle: React.CSSProperties = {
    height: `${certStampHeightPx}px`,
    width: 'auto',
    maxWidth: hasHeadmasterSig ? '44%' : '100%',
    transform: `translate(${stampOffsetX}px, ${stampOffsetY}px)`,
  };
  const kepsekStyle: React.CSSProperties = {
    height: `${certKepsekHeightPx}px`,
    width: 'auto',
    maxWidth: hasStamp ? '50%' : '100%',
    transform: `translate(${kepsekOffsetX}px, ${kepsekOffsetY}px)`,
  };
  const teacherStyle: React.CSSProperties = {
    height: `${certTeacherHeightPx}px`,
    width: 'auto',
    maxWidth: '100%',
    transform: `translate(${teacherOffsetX}px, ${teacherOffsetY}px)`,
  };

  return (
    <div className="space-y-6 certificate-print-wrapper">
      {/* Header Banner */}
      <div className="no-print border-b border-amber-300 pb-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 text-white p-5 rounded-2xl shadow-lg">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shadow shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif-title font-bold text-lg sm:text-xl text-white">
              Sertifikat Siswa Terbaik (Peringkat 1, 2, &amp; 3 Hasil Kuis)
            </h2>
            <p className="text-xs text-emerald-100 mt-0.5">
              Terhubung otomatis dengan TTD Kepala Sekolah, Stempel Sekolah, dan TTD Guru Mapel ({input.mapel} · {input.kelas} · {semesterLabel})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onBackToMedia && (
            <button
              type="button"
              onClick={onBackToMedia}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white text-emerald-950 hover:bg-emerald-50 rounded-xl text-xs font-black shadow cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Media</span>
            </button>
          )}
          {mediaQuizScores && mediaQuizScores.length > 0 && (
            <button
              type="button"
              onClick={handleImportFromMediaScores}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/15 hover:bg-white/25 border border-amber-300/60 text-amber-200 rounded-xl text-xs font-bold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Ambil Skor Kuis Media</span>
            </button>
          )}
          <button
            type="button"
            disabled={importingRoster}
            onClick={handleImportFromAttendance}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {importingRoster ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Users className="w-3.5 h-3.5 text-amber-300" />}
            <span>Ambil dari Absensi</span>
          </button>
          <button
            type="button"
            onClick={() => setBulkOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-amber-300" />
            <span>Impor Nilai</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => persistState(state)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black shadow cursor-pointer disabled:opacity-60"
          >
            <CloudUpload className="w-3.5 h-3.5" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Nilai'}</span>
          </button>
          <button
            type="button"
            disabled={topThreeWinners.length === 0}
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak / PDF (1–3)</span>
          </button>
          <a
            href={
              activeSid
                ? `/api/interactive-media-app?section=sertifikat-top3&sid=${encodeURIComponent(activeSid)}`
                : '/api/interactive-media-app?section=sertifikat-top3'
            }
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              const syncedPayload = {
                ...state,
                isPreviewSeed,
                updatedAt: new Date().toISOString(),
              };
              try {
                window.localStorage.setItem('pai_media_cert_state', JSON.stringify(syncedPayload));
              } catch {
                // ignore storage quota errors
              }
              void fetch('/api/interactive-media-session', {
                method: 'POST',
                keepalive: true,
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${authToken}`,
                },
                body: JSON.stringify({
                  ctx: buildUnifiedMediaCtx(input, content, attendanceStudents),
                  state: syncedPayload,
                }),
              }).catch(() => {});
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
            <span>Buka Tab Baru</span>
          </a>
        </div>
      </div>

      {/* Notifikasi Data Awal Pratinjau */}
      {isPreviewSeed && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-amber-50 border border-amber-200 text-amber-950 rounded-2xl px-4 py-3 text-xs">
          <p>
            <span className="font-bold">Pratinjau Otomatis Peringkat 1–3:</span> Menampilkan skor dari Kuis Media / contoh agar sertifikat langsung terlihat. Anda dapat langsung mengganti nama &amp; nilai siswa di bagian bawah atau bermain kuis agar otomatis terisi.
          </p>
          <button
            type="button"
            onClick={() => {
              setIsPreviewSeed(false);
              setState((prev) => ({ ...prev, entries: [] }));
            }}
            className="px-3 py-1.5 bg-white hover:bg-amber-100 border border-amber-300 rounded-xl font-bold text-[11px] shrink-0 cursor-pointer"
          >
            Kosongkan Data Awal
          </button>
        </div>
      )}

      {/* Podium Peringkat 1, 2, dan 3 Khusus Penerima Sertifikat */}
      <div className="no-print space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2">
          <h3 className="font-serif-title font-bold text-slate-900 text-base flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#B68A35]" />
            <span>Penerima Sertifikat Khusus (Otomatis 3 Nilai Kuis Tertinggi)</span>
          </h3>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0C3B2E]">
            Khusus Peringkat 1, 2, &amp; 3
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {([1, 2, 3] as TopRank[]).map((rank) => {
            const cfg = RANK_CONFIG[rank];
            const winner = sortedEntries[rank - 1];

            return (
              <div
                key={rank}
                className={`rounded-xl border p-4 shadow-sm flex flex-col justify-between gap-3 ${cfg.cardClass}`}
              >
                <div className="flex items-start justify-between gap-2 border-b border-black/8 pb-2.5">
                  <div className="flex items-center gap-1.5">
                    {rank === 1 ? (
                      <Crown className={`w-4 h-4 ${cfg.rankInkClass}`} />
                    ) : (
                      <Medal className={`w-4 h-4 ${cfg.rankInkClass}`} />
                    )}
                    <span className={`text-[11px] font-bold uppercase tracking-[0.12em] ${cfg.rankInkClass}`}>
                      {cfg.title} · {cfg.medalName}
                    </span>
                  </div>
                  {winner && (
                    <span className="font-serif-title text-xl font-bold text-slate-900 tabular-nums leading-none">
                      {winner.skor}
                    </span>
                  )}
                </div>

                {winner ? (
                  <>
                    <div>
                      <p className="text-[11px] font-medium text-slate-600">{cfg.subtitle}</p>
                      <p className="font-serif-title font-bold text-lg text-slate-950 mt-0.5 leading-snug">
                        {winner.nama}
                      </p>
                      {winner.nis && (
                        <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">NIS: {winner.nis}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-black/8">
                      <button
                        type="button"
                        onClick={() => setPreviewFilter(rank)}
                        className="flex-1 px-2.5 py-1.5 bg-white/90 hover:bg-white border border-slate-300 text-slate-800 rounded-lg text-[11px] font-semibold cursor-pointer"
                      >
                        Lihat Sertifikat
                      </button>
                      <button
                        type="button"
                        disabled={downloadingRank === rank}
                        onClick={() => handleDownloadPng(rank, winner)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0C3B2E] hover:bg-[#092B21] text-amber-50 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {downloadingRank === rank ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5 text-amber-300" />
                        )}
                        <span>PNG</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="py-4 text-center text-xs text-slate-500 italic">
                    Belum ada siswa di {cfg.title}. Tambahkan minimal {rank} nilai hasil kuis siswa.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Pratinjau Sertifikat */}
      {topThreeWinners.length > 0 && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
          <div className="inline-flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1">
            <button
              type="button"
              onClick={() => setPreviewFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                previewFilter === 'all'
                  ? 'bg-[#0C3B2E] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              Semua (Peringkat 1–3)
            </button>
            {topThreeWinners.map(({ rank }) => (
              <button
                key={rank}
                type="button"
                onClick={() => setPreviewFilter(rank)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  previewFilter === rank
                    ? 'bg-white text-slate-900 shadow-sm border border-amber-400/70'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                Peringkat {rank}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            Saat klik <strong>Cetak / PDF (1–3)</strong>, seluruh sertifikat peringkat 1–3 dicetak otomatis 1 halaman A4 Landscape per siswa.
          </p>
        </div>
      )}

      {/* Pratinjau & Lembar Cetak Sertifikat (Khusus Top 3 — Langsung Tampil) */}
      <div className="space-y-10">
        {topThreeWinners.map(({ rank, entry }) => {
          const cfg = RANK_CONFIG[rank];
          const nomorSertifikat = buildCertificateNumber(rank);
          const quizTitle = state.judulQuis.trim() || `Kuis Evaluasi ${input.materiPokok}`;
          const isHiddenOnScreen = previewFilter !== 'all' && previewFilter !== rank;

          return (
            <div
              key={`${rank}-${entry.id}`}
              className={`space-y-2.5 ${isHiddenOnScreen ? 'hidden print:block' : ''}`}
            >
              <div className="no-print flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  {cfg.title} ({cfg.medalName}) — <span className="text-slate-950 font-bold">{entry.nama}</span> · Skor {entry.skor}
                </span>
                <button
                  type="button"
                  disabled={downloadingRank === rank}
                  onClick={() => handleDownloadPng(rank, entry)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0C3B2E] hover:bg-[#092B21] text-amber-50 rounded-lg text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {downloadingRank === rank ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span>Unduh Gambar PNG</span>
                </button>
              </div>

              {/* Archival Formal Diploma Sheet */}
              <div
                className="certificate-sheet relative rounded-sm p-3 sm:p-5 shadow-[0_20px_50px_-15px_rgba(12,59,46,0.22)] border border-[#0C3B2E]/25"
                style={{
                  background:
                    'radial-gradient(circle at 50% 35%, #FFFDF8 0%, #FAF5E8 62%, #F3EBD8 100%)',
                }}
              >
                {/* Outer engraved dark forest border + nested antique gold & hairline inner borders */}
                <div className="border-[2.5px] border-[#0C3B2E] p-1.5 sm:p-2">
                  <div className="relative border border-[#B68A35] p-6 sm:p-10 lg:px-14 lg:py-10 overflow-hidden">
                    {/* Subtle inner hairline border */}
                    <div className="pointer-events-none absolute inset-2 border border-[#0C3B2E]/25" />

                    {/* Bespoke Engraved Corner Filigree */}
                    <CertificateCornerFiligree position="tl" />
                    <CertificateCornerFiligree position="tr" />
                    <CertificateCornerFiligree position="bl" />
                    <CertificateCornerFiligree position="br" />
                    <ArchivalRadialWatermark />

                    {/* Institutional Header & Crest */}
                    <div className="relative z-10 text-center space-y-1.5 pt-1">
                      <InstitutionalCrest />

                      <p className="font-diploma-crest text-[11px] sm:text-xs font-bold tracking-[0.28em] text-[#0C3B2E] uppercase pt-1">
                        {input.schoolName}
                      </p>

                      {nomorSertifikat && (
                        <p className="text-[11px] font-medium tracking-[0.08em] text-[#6B6459] tabular-nums">
                          Nomor: {nomorSertifikat}
                        </p>
                      )}

                      <h2 className="font-diploma-crest text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#092D23] tracking-[0.11em] pt-2 leading-tight">
                        SERTIFIKAT PENGHARGAAN
                      </h2>

                      {/* Gold hairline rule with central diamond ornament */}
                      <div className="flex items-center justify-center gap-3 pt-1 pb-1.5 max-w-md mx-auto">
                        <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#B68A35] to-[#B68A35]" />
                        <span className="w-2 h-2 rotate-45 bg-[#B68A35] inline-block shrink-0" />
                        <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#B68A35] to-[#B68A35]" />
                      </div>

                      {/* Zero-pill classical engraved rank kicker */}
                      <p className={`font-diploma-crest text-xs sm:text-sm font-bold tracking-[0.22em] uppercase ${cfg.rankInkClass}`}>
                        {cfg.title} · {cfg.predicate}
                      </p>
                    </div>

                    {/* Recipient Dedication & Citation */}
                    <div className="relative z-10 text-center mt-5 sm:mt-6 space-y-2.5 max-w-3xl mx-auto">
                      <p className="font-diploma-prose italic text-base sm:text-lg text-[#57534E]">
                        Dengan rasa hormat dan apresiasi setinggi-tingginya diberikan kepada:
                      </p>

                      <div className="inline-block px-6 sm:px-10 pt-1 pb-2 border-b border-[#B68A35]">
                        <p className="font-serif-title text-2xl sm:text-4xl lg:text-[40px] font-bold text-[#141917] tracking-[0.03em] leading-tight">
                          {entry.nama}
                        </p>
                      </div>

                      {entry.nis && (
                        <p className="text-xs font-medium tracking-[0.12em] text-[#6B6459] uppercase tabular-nums">
                          NIS / NISN : {entry.nis}
                        </p>
                      )}

                      <p className="font-diploma-prose text-base sm:text-[18px] text-[#292524] leading-relaxed pt-2 max-w-2xl mx-auto">
                        Atas prestasi akademik gemilang dengan meraih{' '}
                        <span className="font-bold text-[#0C3B2E]">
                          Peringkat {rank} (Nilai Terbaik {cfg.roman})
                        </span>{' '}
                        melalui perolehan skor{' '}
                        <span className="font-bold text-[#092D23] border-b border-[#B68A35] px-1 tabular-nums">
                          {entry.skor}
                        </span>{' '}
                        pada <span className="font-semibold text-[#141917]">{quizTitle}</span>, mata
                        pelajaran <span className="font-semibold text-[#141917]">{input.mapel}</span>,{' '}
                        {input.kelas} ({semesterLabel}) Tahun Pelajaran{' '}
                        <span className="tabular-nums">{input.tahunPelajaran}</span>.
                      </p>
                    </div>

                    {/* Authentic Pengesahan Footer with Centered Verification Barcode */}
                    <div className="relative z-10 mt-7 sm:mt-9 grid grid-cols-1 sm:grid-cols-3 items-end gap-6 text-xs sm:text-sm">
                      {/* Left: Kepala Sekolah + Stempel */}
                      <div className="text-center space-y-0.5">
                        <p className="font-diploma-prose italic text-sm text-[#57534E]">Mengetahui,</p>
                        <p className="font-semibold text-[#1C1917]">Kepala {input.schoolName}</p>
                        <div
                          style={{ minHeight: `${certSigRowMinHeight}px` }}
                          className="relative py-2 flex items-center justify-center gap-3"
                        >
                          {hasStamp && (
                            <img
                              src={input.schoolStamp}
                              alt="Stempel Sekolah"
                              style={stampStyle}
                              className="relative z-0 shrink-0 object-contain opacity-90 mix-blend-multiply pointer-events-none select-none"
                            />
                          )}
                          {hasHeadmasterSig && (
                            <img
                              src={input.headmasterSignature}
                              alt={`TTD ${input.headmasterName}`}
                              style={kepsekStyle}
                              className="relative z-10 min-w-0 object-contain pointer-events-none select-none"
                            />
                          )}
                        </div>
                        <p className="font-bold text-[#141917] border-b border-[#292524]/70 pb-0.5 inline-block px-3">
                          {input.headmasterName}
                        </p>
                        <p className="text-[#57534E] text-[11px] tabular-nums">
                          {formatNipDisplay(input.headmasterNip)}
                        </p>
                      </div>

                      {/* Center: Student Identity QR & Linear Verification Barcode */}
                      <div className="flex flex-col items-center justify-end">
                        <CertificateVerificationBarcode
                          verificationInput={{
                            schoolName: input.schoolName,
                            studentName: entry.nama,
                            nis: entry.nis,
                            rank,
                            score: entry.skor,
                            quizTitle,
                            mapel: input.mapel,
                            kelas: input.kelas,
                            semester: input.semester,
                            tahunPelajaran: input.tahunPelajaran,
                            nomorSertifikat,
                          }}
                        />
                      </div>

                      {/* Right: Guru Mapel */}
                      <div className="text-center space-y-0.5">
                        <p className="font-diploma-prose italic text-sm text-[#57534E]">
                          {state.tanggalTerbit || input.kotaTanggal}
                        </p>
                        <p className="font-semibold text-[#1C1917]">Guru Mata Pelajaran</p>
                        <div
                          style={{ minHeight: `${certSigRowMinHeight}px` }}
                          className="relative py-2 flex items-center justify-center"
                        >
                          {hasTeacherSig && (
                            <img
                              src={input.teacherSignature}
                              alt={`TTD ${input.teacherName}`}
                              style={teacherStyle}
                              className="max-w-full object-contain pointer-events-none select-none"
                            />
                          )}
                        </div>
                        <p className="font-bold text-[#141917] border-b border-[#292524]/70 pb-0.5 inline-block px-3">
                          {input.teacherName}
                        </p>
                        <p className="text-[#57534E] text-[11px] tabular-nums">
                          {formatNipDisplay(input.teacherNip)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pengaturan Kuis & Tanggal Sertifikat */}
      <div className="no-print space-y-4 pt-4 border-t border-slate-200">
        <h3 className="font-serif-title font-bold text-slate-900 text-base">
          Kelola Data Kuis &amp; Nilai Siswa
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Judul / Nama Kuis</label>
            <input
              type="text"
              value={state.judulQuis}
              onChange={(e) => setState((prev) => ({ ...prev, judulQuis: e.target.value }))}
              placeholder={`Kuis Evaluasi ${input.materiPokok}`}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Kota &amp; Tanggal Sertifikat</label>
            <input
              type="text"
              value={state.tanggalTerbit}
              onChange={(e) => setState((prev) => ({ ...prev, tanggalTerbit: e.target.value }))}
              placeholder={input.kotaTanggal}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nomor Sertifikat (Opsional)</label>
            <input
              type="text"
              value={state.nomorAwal}
              onChange={(e) => setState((prev) => ({ ...prev, nomorAwal: e.target.value }))}
              placeholder="Contoh: 421.2/SERT-KUIS/2026"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Impor Massal Nilai Kuis */}
        {bulkOpen && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3 text-xs">
            <p className="font-bold text-amber-950">
              Impor Nilai Kuis Sekaligus (Satu siswa per baris: <span className="font-mono">Nama Siswa, Nilai, NIS opsional</span>)
            </p>
            <textarea
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'Ahmad Fauzan, 98, 2026001\nSiti Aisyah, 95, 2026002\nMuhammad Rizky, 92, 2026003\nNadia Putri, 84'}
              className="w-full p-3 bg-white border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBulkImport}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl cursor-pointer"
              >
                Tambahkan Daftar Nilai
              </button>
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="px-3 py-2 text-slate-600 hover:bg-white rounded-xl font-semibold cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Form Input Nilai Hasil Kuis */}
        <form
          onSubmit={handleAddEntry}
          className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-xs"
        >
          <div className="sm:col-span-4">
            <label className="block font-bold text-emerald-950 mb-1">Nama Siswa</label>
            <input
              type="text"
              required
              value={newNama}
              onChange={(e) => setNewNama(e.target.value)}
              placeholder="Masukkan nama lengkap siswa..."
              className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-bold text-emerald-950 mb-1">NIS (Opsional)</label>
            <input
              type="text"
              value={newNis}
              onChange={(e) => setNewNis(e.target.value)}
              placeholder="NIS / NISN"
              className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-bold text-emerald-950 mb-1">Nilai Kuis (0–100)</label>
            <input
              type="number"
              min={0}
              max={100}
              step="0.5"
              required
              value={newSkor}
              onChange={(e) => setNewSkor(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl font-bold tabular-nums focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-bold text-emerald-950 mb-1">Catatan (Opsional)</label>
            <input
              type="text"
              value={newCatatan}
              onChange={(e) => setNewCatatan(e.target.value)}
              placeholder="Keterangan"
              className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Nilai</span>
            </button>
          </div>
        </form>

        {/* Tabel Rekap Seluruh Nilai Kuis (diurutkan otomatis) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-serif-title font-bold text-slate-900 text-sm">
              Daftar Nilai Hasil Kuis Siswa ({sortedEntries.length} Siswa)
            </h4>
            {loading && <span className="text-xs text-slate-500">Memuat data tersimpan...</span>}
          </div>

          {sortedEntries.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-600">
              Belum ada nilai kuis siswa. Masukkan nama &amp; nilai kuis di form atas, atau klik <strong>Ambil dari Absensi</strong> untuk memuat daftar siswa kelas ini.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="p-3 w-20 text-center">Peringkat</th>
                    <th className="p-3">Nama Siswa</th>
                    <th className="p-3 w-32">NIS</th>
                    <th className="p-3 w-28 text-center">Nilai Kuis</th>
                    <th className="p-3">Status Sertifikat</th>
                    <th className="p-3 w-16 text-center">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {sortedEntries.map((item, idx) => {
                    const rankNum = idx + 1;
                    const isTop3 = rankNum <= 3;
                    return (
                      <tr
                        key={item.id}
                        className={isTop3 ? 'bg-amber-50/40 font-semibold' : 'bg-white'}
                      >
                        <td className="p-2.5 text-center tabular-nums">
                          {isTop3 ? (
                            <span className={`font-bold text-xs ${RANK_CONFIG[rankNum as TopRank].rankInkClass}`}>
                              #{rankNum}
                            </span>
                          ) : (
                            <span className="text-slate-500 font-semibold">#{rankNum}</span>
                          )}
                        </td>
                        <td className="p-2.5 text-slate-900">{item.nama}</td>
                        <td className="p-2.5 text-slate-600 tabular-nums">{item.nis || '-'}</td>
                        <td className="p-2.5 text-center">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step="0.5"
                            value={item.skor}
                            onChange={(e) => handleScoreChange(item.id, e.target.value)}
                            className="w-20 px-2 py-1 text-center font-bold border border-slate-300 rounded-lg tabular-nums focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                          />
                        </td>
                        <td className="p-2.5">
                          {isTop3 ? (
                            <span className="inline-flex items-center gap-1.5 text-[#0C3B2E] text-xs font-semibold">
                              <Award className="w-3.5 h-3.5 text-[#B68A35]" />
                              <span>Berhak Sertifikat Peringkat {rankNum}</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              Peserta Kuis (Khusus Peringkat 1–3)
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(item.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            title="Hapus siswa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
