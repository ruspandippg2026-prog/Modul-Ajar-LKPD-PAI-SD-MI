import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
  Link2,
  ListChecks,
  Maximize2,
  Minimize2,
  MonitorPlay,
  RefreshCw,
  Users,
} from 'lucide-react';
import type { ClassAttendanceState, GeneratedModuleContent, ModuleFormInput } from '../types/module';
import { buildUnifiedMediaCtx, type MediaAttendanceStudent } from '../utils/moduleMediaCtx';
import { CertificateView, type MediaQuizScorePayload } from './CertificateView';

export const INTERACTIVE_MEDIA_URL = 'https://gentle-gelato-4c79a3.netlify.app';
export const INTERACTIVE_MEDIA_IFRAME_SRC = '/api/interactive-media-app';

interface InteractiveMediaViewProps {
  authToken: string;
  input: ModuleFormInput;
  content: GeneratedModuleContent;
  onNotify: (msg: string) => void;
  initialSid?: string | null;
  onSidChange?: (sid: string) => void;
  onJumpToView?: (mode: 'full' | 'kktp' | 'attendance' | 'bank-soal') => void;
}

export const InteractiveMediaView: React.FC<InteractiveMediaViewProps> = ({
  authToken,
  input,
  content,
  onNotify,
  initialSid,
  onSidChange,
  onJumpToView,
}) => {
  const [showCertificate, setShowCertificate] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [copiedContext, setCopiedContext] = useState(false);
  const [copiedStudentLink, setCopiedStudentLink] = useState(false);
  const [copiedSharedLink, setCopiedSharedLink] = useState(false);
  const [studentPreview, setStudentPreview] = useState(false);
  const [mediaSid, setMediaSid] = useState<string | null>(initialSid ?? null);
  const [attendanceStudents, setAttendanceStudents] = useState<MediaAttendanceStudent[]>([]);
  const [mediaQuizScores, setMediaQuizScores] = useState<MediaQuizScorePayload[]>([]);
  const [latestQuizAttempt, setLatestQuizAttempt] = useState<
    (MediaQuizScorePayload & { token: number }) | null
  >(null);

  useEffect(() => {
    if (initialSid && !mediaSid) {
      setMediaSid(initialSid);
    }
  }, [initialSid, mediaSid]);

  const effectiveSid = mediaSid || initialSid || null;
  const isFullscreenMedia = !showCertificate && expanded;

  useEffect(() => {
    let active = true;
    const loadAttendance = async () => {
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
        if (!res.ok) return;
        const data = await res.json();
        const att = data?.attendance as ClassAttendanceState | undefined;
        if (active && att && Array.isArray(att.students)) {
          setAttendanceStudents(
            att.students
              .filter((st) => st.nama && st.nama.trim())
              .map((st) => ({ nama: st.nama.trim(), nis: (st.nis || '').trim() })),
          );
        }
      } catch {
        // ignore transient network errors
      }
    };
    void loadAttendance();
    return () => {
      active = false;
    };
  }, [authToken, input.kelas, input.semester, input.mapel, input.tahunPelajaran]);

  useEffect(() => {
    const ctxPayload = buildUnifiedMediaCtx(input, content, attendanceStudents);
    try {
      window.localStorage.setItem('pai_media_cert_ctx', JSON.stringify(ctxPayload));
    } catch {
      // ignore storage quota errors
    }
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel('pai_cert_sync');
        ch.postMessage({ type: 'CERT_CTX_SYNC', ctx: ctxPayload });
        ch.close();
      } catch {
        // ignore channel errors
      }
    }

    let active = true;
    const syncSessionSnapshot = async () => {
      try {
        let localState: Record<string, unknown> | null = null;
        try {
          const raw = window.localStorage.getItem('pai_media_cert_state');
          if (raw) {
            const parsed = JSON.parse(raw) as Record<string, unknown>;
            if (
              parsed &&
              parsed.kelas === input.kelas &&
              parsed.semester === input.semester &&
              parsed.mapel === input.mapel
            ) {
              localState = parsed;
            }
          }
        } catch {
          localState = null;
        }

        const res = await fetch('/api/interactive-media-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            ctx: ctxPayload,
            ...(localState ? { state: localState } : {}),
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (active && typeof data?.sid === 'string') {
          setMediaSid(data.sid);
          onSidChange?.(data.sid);
        }
      } catch {
        // ignore transient errors
      }
    };
    void syncSessionSnapshot();

    return () => {
      active = false;
    };
  }, [authToken, input, content, attendanceStudents, onSidChange]);

  useEffect(() => {
    let active = true;
    const syncSavedCertificates = async () => {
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
        if (!res.ok) return;
        const data = await res.json();
        if (active && data?.certificateState) {
          const dbState = data.certificateState as { entries?: unknown[]; judulQuis?: string; tanggalTerbit?: string };
          const hasEntries = Array.isArray(dbState.entries) && dbState.entries.length > 0;
          const existingRaw = window.localStorage.getItem('pai_media_cert_state');
          if (hasEntries || !existingRaw) {
            window.localStorage.setItem(
              'pai_media_cert_state',
              JSON.stringify({
                ...dbState,
                judulQuis: dbState.judulQuis || `Kuis Evaluasi ${input.materiPokok}`,
                tanggalTerbit: dbState.tanggalTerbit || input.kotaTanggal,
                isPreviewSeed: !hasEntries,
              }),
            );
          }
        }
      } catch {
        // ignore network errors
      }
    };
    void syncSavedCertificates();
    return () => {
      active = false;
    };
  }, [authToken, input.kelas, input.semester, input.mapel, input.tahunPelajaran, input.materiPokok, input.kotaTanggal]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | {
            type?: string;
            entry?: MediaQuizScorePayload;
            allScores?: MediaQuizScorePayload[];
            state?: Record<string, unknown>;
          }
        | undefined;
      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'MEDIA_QUIZ_ATTEMPT') {
        if (Array.isArray(data.allScores)) {
          setMediaQuizScores(data.allScores);
        }
        if (data.entry && data.entry.nama) {
          setLatestQuizAttempt({
            nama: data.entry.nama,
            skor: Number(data.entry.skor || 0),
            level: data.entry.level,
            token: Date.now(),
          });
        }
      } else if (data.type === 'MEDIA_OPEN_TOP3_CERTIFICATES') {
        if (Array.isArray(data.allScores)) {
          setMediaQuizScores(data.allScores);
        }
        setExpanded(false);
        setShowCertificate(true);
      } else if (data.type === 'MEDIA_CERT_STATE_SYNC' && data.state) {
        try {
          window.localStorage.setItem('pai_media_cert_state', JSON.stringify(data.state));
        } catch {
          // ignore storage quota errors
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleReload = () => {
    setIsLoading(true);
    setReloadKey((prev) => prev + 1);
  };

  const handleCopyContext = async () => {
    const tujuanList =
      content.desainPembelajaran?.tujuanPembelajaran?.length > 0
        ? content.desainPembelajaran.tujuanPembelajaran
        : (input.tujuanPembelajaran || '')
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean);
    const atpList =
      content.desainPembelajaran?.alurTujuanPembelajaran &&
      content.desainPembelajaran.alurTujuanPembelajaran.length > 0
        ? content.desainPembelajaran.alurTujuanPembelajaran
        : (input.alurTujuanPembelajaran || '')
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean);

    const summaryText = [
      `Mata Pelajaran: ${input.mapel}`,
      `Jenjang / Kelas: ${input.jenjang} ${input.kelas} (${input.fase}) - Semester ${input.semester}`,
      `Materi Pokok: ${input.materiPokok}`,
      tujuanList.length > 0
        ? `Tujuan Pembelajaran (TP):\n${tujuanList.map((tp, idx) => `${idx + 1}. ${tp}`).join('\n')}`
        : '',
      atpList.length > 0
        ? `Alur Tujuan Pembelajaran (ATP):\n${atpList.map((atp, idx) => `${idx + 1}. ${atp}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedContext(true);
      onNotify('Info materi aktif berhasil disalin.');
      setTimeout(() => setCopiedContext(false), 2500);
    } catch {
      onNotify('Gagal menyalin otomatis. Silakan salin materi dari dokumen modul.');
    }
  };

  const connectedMediaHref = effectiveSid
    ? `${INTERACTIVE_MEDIA_IFRAME_SRC}?sid=${encodeURIComponent(effectiveSid)}`
    : INTERACTIVE_MEDIA_IFRAME_SRC;

  const studentPortalPath = effectiveSid
    ? `/media-siswa?sid=${encodeURIComponent(effectiveSid)}`
    : '';
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
  const isPrivateAiStudioDevHost = currentHost.startsWith('ais-dev-');
  const sharedOrigin = isPrivateAiStudioDevHost
    ? `https://${currentHost.replace(/^ais-dev-/, 'ais-pre-')}`
    : '';

  const studentPortalFullUrl =
    studentPortalPath && currentOrigin
      ? `${currentOrigin}${studentPortalPath}`
      : '';
  const studentPortalSharedUrl =
    studentPortalPath && sharedOrigin
      ? `${sharedOrigin}${studentPortalPath}`
      : '';

  const iframeSrc = studentPreview && studentPortalPath ? studentPortalPath : connectedMediaHref;

  const handleCopyStudentLink = async () => {
    if (!studentPortalFullUrl) {
      onNotify('Menyiapkan tautan sesi media siswa, silakan coba sesaat lagi.');
      return;
    }
    try {
      await navigator.clipboard.writeText(studentPortalFullUrl);
      setCopiedStudentLink(true);
      onNotify(
        isPrivateAiStudioDevHost
          ? 'Link disalin. Catatan: link ais-dev hanya terbuka di akun Google AI Studio Anda; gunakan tombol Deploy App untuk link publik siswa.'
          : 'Link login khusus siswa berhasil disalin. Bagikan ke siswa untuk masuk ke Media Pembelajaran Interaktif.',
      );
      setTimeout(() => setCopiedStudentLink(false), 2500);
    } catch {
      onNotify('Gagal menyalin otomatis. Anda dapat menyalin langsung dari kolom Link Siswa.');
    }
  };

  const handleCopySharedStudentLink = async () => {
    if (!studentPortalSharedUrl) return;
    try {
      await navigator.clipboard.writeText(studentPortalSharedUrl);
      setCopiedSharedLink(true);
      onNotify('Link Shared (ais-pre) berhasil disalin. Pastikan Share App di Google AI Studio sudah aktif.');
      setTimeout(() => setCopiedSharedLink(false), 2500);
    } catch {
      onNotify('Gagal menyalin otomatis Link Shared.');
    }
  };

  const soalCount =
    content.bankSoal50?.soalPilihanGanda?.length ||
    content.lampiran4AsesmenSumatif?.soalPilihanGanda?.length ||
    0;

  return (
    <>
      {showCertificate && (
        <CertificateView
          authToken={authToken}
          input={input}
          content={content}
          attendanceStudents={attendanceStudents}
          onNotify={onNotify}
          onBackToMedia={() => setShowCertificate(false)}
          mediaQuizScores={mediaQuizScores}
          latestQuizAttempt={latestQuizAttempt}
          mediaSid={effectiveSid}
          onSidChange={(sid) => {
            setMediaSid(sid);
            onSidChange?.(sid);
          }}
        />
      )}

      <div
        className={
          showCertificate
            ? 'hidden'
            : isFullscreenMedia
              ? 'fixed inset-0 z-50 bg-slate-50 flex flex-col p-3 sm:p-4 gap-3'
              : 'flex flex-col gap-4'
        }
      >
        {/* Header & Unified Navigation Toolbar */}
        <div className="no-print bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-emerald-800/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider">
                  <MonitorPlay className="w-3.5 h-3.5" />
                  <span>Media Terpadu Modul Ajar</span>
                </span>
                <span className="text-[11px] font-semibold text-emerald-100 bg-white/10 px-2.5 py-1 rounded-lg border border-white/15 tabular-nums">
                  {input.jenjang} {input.kelas} · Sem {input.semester}
                </span>
                {soalCount > 0 && (
                  <span className="text-[11px] font-semibold text-amber-200 bg-white/10 px-2.5 py-1 rounded-lg border border-white/15 tabular-nums">
                    {soalCount} Soal Modul Tersambung
                  </span>
                )}
              </div>
              <h2 className="font-serif-title text-lg sm:text-xl font-bold text-white truncate">
                {input.materiPokok || input.mapel}
              </h2>
              <p className="text-xs text-emerald-100/90 truncate">
                {input.mapel} · Guru Mapel: {input.teacherName} ({input.schoolName})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyContext}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition cursor-pointer"
              >
                {copiedContext ? (
                  <Check className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-amber-300" />
                )}
                <span>{copiedContext ? 'Materi Disalin' : 'Salin Info Materi'}</span>
              </button>

              <button
                type="button"
                onClick={handleReload}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Muat Ulang</span>
              </button>

              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition shadow-sm cursor-pointer"
              >
                {expanded ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Mode Normal</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Layar Penuh</span>
                  </>
                )}
              </button>

              <a
                href={connectedMediaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition border border-emerald-400/40 shadow-sm"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Tab Baru</span>
              </a>
            </div>
          </div>

          {/* Dedicated Student Direct Login Link Strip */}
          <div className="pt-3 border-t border-white/15 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-amber-200 leading-tight">
                    Link Login Khusus Siswa (Media Pembelajaran Interaktif)
                  </p>
                  <p className="text-[11px] text-emerald-100/80 truncate">
                    Siswa dapat langsung login nama/NIS dan masuk ke materi, kuis, presensi, refleksi, serta sertifikat juara.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 min-w-0">
                <div className="flex items-center gap-1.5 bg-slate-950/45 border border-white/20 rounded-xl px-2.5 py-1.5 max-w-xs sm:max-w-sm">
                  <Link2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <input
                    type="text"
                    readOnly
                    value={studentPortalFullUrl || 'Menyiapkan tautan siswa...'}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label="Link Login Khusus Siswa Media Pembelajaran Interaktif"
                    className="bg-transparent text-[11px] text-emerald-50 font-mono w-full min-w-[160px] focus:outline-none truncate"
                  />
                </div>

                <button
                  type="button"
                  disabled={!studentPortalFullUrl}
                  onClick={handleCopyStudentLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {copiedStudentLink ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedStudentLink ? 'Link Disalin' : 'Salin Link Siswa'}</span>
                </button>

                {studentPortalSharedUrl && (
                  <button
                    type="button"
                    onClick={handleCopySharedStudentLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 border border-teal-400/50 text-white text-xs font-bold transition cursor-pointer"
                  >
                    {copiedSharedLink ? (
                      <Check className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-amber-300" />
                    )}
                    <span>{copiedSharedLink ? 'Shared Disalin' : 'Salin Link Shared'}</span>
                  </button>
                )}

                {studentPortalPath && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoading(true);
                      setStudentPreview((prev) => !prev);
                      setReloadKey((prev) => prev + 1);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      studentPreview
                        ? 'bg-emerald-500 border-emerald-300 text-white shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 border-white/25 text-white'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
                    <span>{studentPreview ? 'Kembali ke Mode Guru' : 'Pratinjau Mode Siswa'}</span>
                  </button>
                )}

                {studentPortalPath && (
                  <a
                    href={studentPortalPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                    <span>Buka Portal Siswa</span>
                  </a>
                )}
              </div>
            </div>

            {isPrivateAiStudioDevHost && (
              <div className="bg-amber-950/50 border border-amber-400/40 rounded-xl px-3 py-2 text-[11px] text-amber-100 leading-relaxed">
                <strong>Catatan Akses Link Siswa:</strong> Tautan berawalan <code className="font-mono text-amber-300">ais-dev-...</code> adalah pratinjau privat editor AI Studio sehingga diblokir oleh halaman pemeriksaan cookie/login Google jika dibuka di HP siswa atau browser lain. Agar siswa dapat langsung membuka link di HP tanpa kendala, silakan <strong>Deploy</strong> aplikasi (tombol roket/Deploy di pojok kanan atas) lalu bagikan link dari domain publik hasil deploy tersebut, atau gunakan tombol <strong>Pratinjau Mode Siswa</strong> di atas untuk mencobanya langsung di sini.
              </div>
            )}
          </div>

          {/* Unified Quick-Switch Navigation Linking Media, Certificates, Modul Ajar, Bank Soal & Absensi */}
          <div className="pt-3 border-t border-white/15 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCertificate(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black shadow-sm cursor-pointer"
            >
              <MonitorPlay className="w-3.5 h-3.5" />
              <span>Media Interaktif</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                setShowCertificate(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span>Sertifikat Juara (Top 3)</span>
            </button>

            {onJumpToView && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    onJumpToView('full');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-emerald-50 text-xs font-semibold transition cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Modul Ajar</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    onJumpToView('bank-soal');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-emerald-50 text-xs font-semibold transition cursor-pointer"
                >
                  <ListChecks className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Bank Soal</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    onJumpToView('attendance');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-emerald-50 text-xs font-semibold transition cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Absensi ({attendanceStudents.length})</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Embedded Interactive Media Viewport */}
        <div
          className={`relative rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-white ${
            isFullscreenMedia ? 'flex-1 min-h-0' : 'h-[76vh] min-h-[600px]'
          }`}
        >
          {isLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-50/95 backdrop-blur-sm gap-3 p-6 text-center pointer-events-none">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-sm">
                <MonitorPlay className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Memuat Media Pembelajaran Interaktif...
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Menghubungkan materi modul ajar, bank soal, presensi, dan sertifikat secara terpadu.
                </p>
              </div>
            </div>
          )}

          <iframe
            key={`${reloadKey}-${studentPreview ? 'student' : 'teacher'}`}
            src={iframeSrc}
            title={studentPreview ? 'Portal Login Siswa - Media Pembelajaran Interaktif' : 'Media Pembelajaran Interaktif'}
            onLoad={() => setIsLoading(false)}
            allow="fullscreen; microphone; camera; autoplay; clipboard-write"
            className="w-full h-full border-0 bg-white"
          />
        </div>
      </div>
    </>
  );
};
