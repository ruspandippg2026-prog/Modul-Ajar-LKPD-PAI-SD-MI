import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  Award,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  CloudUpload,
  Compass,
  Copy,
  FileDown,
  FilePenLine,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  IdCard,
  Laptop,
  ListChecks,
  LogOut,
  MessageSquare,
  MonitorPlay,
  Paperclip,
  Presentation,
  Printer,
  Share2,
  Shield,
  Sliders,
  Sparkles,
  Target,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { AbsensiSiswaView } from './components/AbsensiSiswaView';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthScreen } from './components/AuthScreen';
import { BankSoalView } from './components/BankSoalView';
import { InteractiveLkpdView } from './components/InteractiveLkpdView';
import { InteractiveMediaView } from './components/InteractiveMediaView';
import { KktpView } from './components/KktpView';
import { ModuleDocumentView } from './components/ModuleDocumentView';
import { type AppliedCurriculumSnapshot, SettingsModal } from './components/SettingsModal';
import { type SignatureAssetKey } from './components/SignatureUploadPanel';
import {
  DEFAULT_SD_MI_MODULE_CONTENT,
  buildAutoKktpFromModule,
  buildSubjectAwareModuleTemplate,
  createDefaultModuleInput,
  getSubjectProfile,
  getSuggestedAlurTujuanPembelajaran,
  getSuggestedAtpList,
  getSuggestedCapaianPembelajaran,
  getSuggestedTujuanPembelajaran,
  getSuggestedTujuanPembelajaranList,
  parseModuleLines,
  syncModulePertemuanConsistency,
} from './data/paiCurriculum';
import type {
  ActiveMode,
  BankSoalData,
  GeneratedModuleContent,
  KktpData,
  ModuleFormInput,
  SavedModuleRecord,
  SignaturePlacementMap,
  UserProfile,
} from './types/module';
import { exportModuleToWord } from './utils/exportWord';
import { buildUnifiedMediaCtx } from './utils/moduleMediaCtx';
import {
  downloadElementAsPdf,
  downloadScopedPdf,
  isLampiranPrintId,
  type LampiranPrintId,
  type PrintPdfScope,
} from './utils/printPdf';

const AUTH_TOKEN_STORAGE_KEY = 'pai_auth_token_v1';
const getActiveDraftStorageKey = (userId: number) => `pai_active_module_draft_v1_${userId}`;

type MainViewMode =
  | 'full'
  | 'inti'
  | 'interactive-lkpd'
  | 'kktp'
  | 'attendance'
  | 'bank-soal'
  | 'interactive-media'
  | 'archive'
  | 'admin';

export default function App() {
  const [bootLoading, setBootLoading] = useState(true);
  const [adminClaimed, setAdminClaimed] = useState(true);
  const [defaultAdminName, setDefaultAdminName] = useState('Yahya, S.Pd.I');
  const [defaultAdminEmail, setDefaultAdminEmail] = useState('ppgyahya2025@gmail.com');
  const [appUrl, setAppUrl] = useState('');

  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const [viewMode, setViewMode] = useState<MainViewMode>('full');
  const [formInput, setFormInput] = useState<ModuleFormInput>(() => createDefaultModuleInput());
  const [moduleContent, setModuleContent] = useState<GeneratedModuleContent>(
    DEFAULT_SD_MI_MODULE_CONTENT,
  );
  const [editingModuleId, setEditingModuleId] = useState<number | null>(null);

  const [editMode, setEditMode] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isNewModuleDraft, setIsNewModuleDraft] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasSavedOnce, setHasSavedOnce] = useState(false);
  const [savedModules, setSavedModules] = useState<SavedModuleRecord[]>([]);
  const [deleteModuleTarget, setDeleteModuleTarget] = useState<SavedModuleRecord | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [profilePhotoError, setProfilePhotoError] = useState(false);
  const [mediaSid, setMediaSid] = useState<string | null>(null);
  const placementSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasRestoredOrEditedModuleRef = useRef(false);
  const appliedCurriculumRef = useRef<AppliedCurriculumSnapshot>({
    jenjang: formInput.jenjang,
    mapel: formInput.mapel,
    kelas: formInput.kelas,
    semester: formInput.semester,
    pertemuanCount: formInput.pertemuanCount,
    materiPokok: formInput.materiPokok,
    capaianPembelajaran: formInput.capaianPembelajaran,
    tujuanPembelajaran: formInput.tujuanPembelajaran,
    alurTujuanPembelajaran: formInput.alurTujuanPembelajaran || '',
  });

  const syncedModule = useMemo(
    () => syncModulePertemuanConsistency(formInput, moduleContent),
    [formInput, moduleContent],
  );

  useEffect(() => {
    if (!authToken || !currentUser || currentUser.mustChangePassword) return;
    const ctxPayload = buildUnifiedMediaCtx(syncedModule.input, syncedModule.content);
    try {
      window.localStorage.setItem('pai_media_cert_ctx', JSON.stringify(ctxPayload));
    } catch {
      // ignore storage quota errors
    }
    const timer = setTimeout(() => {
      fetch('/api/interactive-media-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ ctx: ctxPayload }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (typeof data?.sid === 'string') {
            setMediaSid(data.sid);
          }
        })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [authToken, currentUser, syncedModule]);

  useEffect(() => {
    return () => {
      if (placementSyncTimerRef.current) {
        clearTimeout(placementSyncTimerRef.current);
      }
    };
  }, []);

  const PROFILE_PHOTO_SRC = '/assets/aistudio/WhatsApp_Image_2026-11-06_at_14.02.52_13a10164.jpeg';

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const persistActiveDraftNow = (
    userId: number,
    inputData: ModuleFormInput,
    contentData: GeneratedModuleContent,
    modId: number | null,
    savedFlag: boolean,
  ) => {
    try {
      const lightweightInput: ModuleFormInput = {
        ...inputData,
        teacherSignature: '',
        headmasterSignature: '',
        schoolStamp: '',
      };
      window.localStorage.setItem(
        getActiveDraftStorageKey(userId),
        JSON.stringify({
          input: lightweightInput,
          content: contentData,
          editingModuleId: modId,
          hasSavedOnce: savedFlag,
        }),
      );
    } catch {
      // ignore storage quota errors
    }
  };

  useEffect(() => {
    if (!authToken || !currentUser || currentUser.mustChangePassword) return;
    if (!hasRestoredOrEditedModuleRef.current) return;
    const timer = setTimeout(() => {
      persistActiveDraftNow(
        currentUser.id,
        syncedModule.input,
        syncedModule.content,
        editingModuleId,
        hasSavedOnce,
      );
    }, 200);
    return () => clearTimeout(timer);
  }, [authToken, currentUser, syncedModule, editingModuleId, hasSavedOnce]);

  const loadAppInfo = async () => {
    try {
      const res = await fetch('/api/app-info');
      const data = await res.json();
      if (res.ok) {
        setAdminClaimed(Boolean(data.adminClaimed));
        if (data.defaultAdminName) setDefaultAdminName(data.defaultAdminName);
        if (data.defaultAdminEmail) setDefaultAdminEmail(data.defaultAdminEmail);
        if (data.appUrl) setAppUrl(data.appUrl);
      }
      const storedToken = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
      if (storedToken) {
        const meRes = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData?.user) {
            applyUserSession(storedToken, meData.user);
            return;
          }
        }
        window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      }
    } catch {
      // ignore initial check error
    } finally {
      setBootLoading(false);
    }
  };

  useEffect(() => {
    loadAppInfo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const restoreModuleFromSavedRecord = (record: SavedModuleRecord, user: UserProfile) => {
    const fallbackAtp = getSuggestedAtpList(
      record.input.mapel,
      record.input.fase,
      record.input.kelas,
      record.input.semester,
      record.input.pertemuanCount,
      record.input.materiPokok,
    );
    const resolvedAtp =
      Array.isArray(record.content.desainPembelajaran?.alurTujuanPembelajaran) &&
      record.content.desainPembelajaran.alurTujuanPembelajaran.length > 0
        ? record.content.desainPembelajaran.alurTujuanPembelajaran
        : fallbackAtp;
    const resolvedTpText =
      Array.isArray(record.content.desainPembelajaran?.tujuanPembelajaran) &&
      record.content.desainPembelajaran.tujuanPembelajaran.length > 0
        ? record.content.desainPembelajaran.tujuanPembelajaran.join('\n')
        : record.input.tujuanPembelajaran;
    const resolvedInput: ModuleFormInput = {
      ...record.input,
      kotaTanggal:
        !record.input.kotaTanggal || record.input.kotaTanggal.trim() === 'Indonesia, November 2026'
          ? 'Ciomas, 15 Desember 2026'
          : record.input.kotaTanggal,
      tujuanPembelajaran: resolvedTpText,
      alurTujuanPembelajaran: record.input.alurTujuanPembelajaran || resolvedAtp.join('\n'),
      teacherSignature: user.teacherSignature || record.input.teacherSignature || '',
      headmasterSignature: user.headmasterSignature || record.input.headmasterSignature || '',
      schoolStamp: user.schoolStamp || record.input.schoolStamp || '',
      signaturePlacements: user.signaturePlacements || record.input.signaturePlacements,
    };
    const synced = syncModulePertemuanConsistency(resolvedInput, {
      ...record.content,
      desainPembelajaran: {
        ...record.content.desainPembelajaran,
        alurTujuanPembelajaran: resolvedAtp,
      },
    });
    hasRestoredOrEditedModuleRef.current = true;
    setFormInput(synced.input);
    setModuleContent(synced.content);
    setEditingModuleId(record.id);
    setHasSavedOnce(true);
    setIsNewModuleDraft(false);
    appliedCurriculumRef.current = {
      jenjang: synced.input.jenjang,
      mapel: synced.input.mapel,
      kelas: synced.input.kelas,
      semester: synced.input.semester,
      pertemuanCount: synced.input.pertemuanCount,
      materiPokok: synced.input.materiPokok,
      capaianPembelajaran: synced.input.capaianPembelajaran,
      tujuanPembelajaran: synced.input.tujuanPembelajaran,
      alurTujuanPembelajaran: synced.input.alurTujuanPembelajaran || '',
    };
  };

  const fetchModules = async (token: string, userForAutoRestore?: UserProfile) => {
    try {
      const res = await fetch('/api/modules', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.modules) ? (data.modules as SavedModuleRecord[]) : [];
        setSavedModules(list);
        if (!hasRestoredOrEditedModuleRef.current && list.length > 0 && userForAutoRestore) {
          restoreModuleFromSavedRecord(list[0], userForAutoRestore);
        }
      }
    } catch {
      // ignore transient error
    }
  };

  const applyUserSession = (token: string, user: UserProfile) => {
    setAuthToken(token);
    setCurrentUser(user);
    setAdminClaimed(true);
    try {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } catch {
      // ignore storage quota errors
    }

    let restoredFromLocal = false;
    try {
      const rawDraft = window.localStorage.getItem(getActiveDraftStorageKey(user.id));
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft) as {
          input?: ModuleFormInput;
          content?: GeneratedModuleContent;
          editingModuleId?: number | null;
          hasSavedOnce?: boolean;
        };
        if (parsed?.input && parsed?.content) {
          const synced = syncModulePertemuanConsistency(
            {
              ...parsed.input,
              teacherSignature: user.teacherSignature ?? parsed.input.teacherSignature ?? '',
              headmasterSignature: user.headmasterSignature ?? parsed.input.headmasterSignature ?? '',
              schoolStamp: user.schoolStamp ?? parsed.input.schoolStamp ?? '',
              signaturePlacements: user.signaturePlacements ?? parsed.input.signaturePlacements,
            },
            parsed.content,
          );
          hasRestoredOrEditedModuleRef.current = true;
          restoredFromLocal = true;
          setFormInput(synced.input);
          setModuleContent(synced.content);
          setEditingModuleId(typeof parsed.editingModuleId === 'number' ? parsed.editingModuleId : null);
          setHasSavedOnce(Boolean(parsed.hasSavedOnce));
          appliedCurriculumRef.current = {
            jenjang: synced.input.jenjang,
            mapel: synced.input.mapel,
            kelas: synced.input.kelas,
            semester: synced.input.semester,
            pertemuanCount: synced.input.pertemuanCount,
            materiPokok: synced.input.materiPokok,
            capaianPembelajaran: synced.input.capaianPembelajaran,
            tujuanPembelajaran: synced.input.tujuanPembelajaran,
            alurTujuanPembelajaran: synced.input.alurTujuanPembelajaran || '',
          };
        }
      }
    } catch {
      // ignore malformed draft
    }

    if (!restoredFromLocal) {
      hasRestoredOrEditedModuleRef.current = false;
      setFormInput((prev) => {
        const nextSchool = user.schoolName || prev.schoolName;
        const detectedJenjang = /\b(MI|MIS|MIN|MADRASAH)\b/i.test(nextSchool)
          ? 'MI'
          : /\b(SD|SDN|SDS|SDIT)\b/i.test(nextSchool)
            ? 'SD'
            : prev.jenjang;
        appliedCurriculumRef.current.jenjang = detectedJenjang;
        return {
          ...prev,
          jenjang: detectedJenjang,
          teacherName: user.name || prev.teacherName,
          teacherNip: user.nip || prev.teacherNip,
          schoolName: nextSchool,
          teacherSignature: user.teacherSignature ?? prev.teacherSignature,
          headmasterSignature: user.headmasterSignature ?? prev.headmasterSignature,
          schoolStamp: user.schoolStamp ?? prev.schoolStamp,
          signaturePlacements: user.signaturePlacements ?? prev.signaturePlacements,
        };
      });
    }

    if (!user.mustChangePassword) {
      setViewMode(user.role === 'admin' && user.activeMode === 'admin' ? 'admin' : 'full');
      fetchModules(token, restoredFromLocal ? undefined : user);
    }
  };

  const handleSaveSignatureAsset = async (key: SignatureAssetKey, dataUrl: string) => {
    setFormInput((prev) => ({ ...prev, [key]: dataUrl }));
    setCurrentUser((prev) => (prev ? { ...prev, [key]: dataUrl } : prev));

    if (!authToken) return;
    try {
      const res = await fetch('/api/auth/signatures', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ [key]: dataUrl }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        const label =
          key === 'headmasterSignature'
            ? 'TTD Kepala Sekolah'
            : key === 'schoolStamp'
              ? 'Stempel Sekolah'
              : 'TTD Guru Mapel';
        showToast(dataUrl ? `${label} berhasil disimpan & tersinkron.` : `${label} berhasil dihapus.`);
      } else if (!res.ok) {
        showToast(data.error || 'Gagal menyimpan tanda tangan / stempel.');
      }
    } catch {
      showToast('Gagal menyinkronkan tanda tangan / stempel ke server.');
    }
  };

  const syncPlacementsToServer = async (nextPlacements: SignaturePlacementMap) => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/auth/signatures', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ signaturePlacements: nextPlacements }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
      }
    } catch {
      // ignore transient network error for debounced placement save
    }
  };

  const handleSaveSignaturePlacements = (next: SignaturePlacementMap, immediate = false) => {
    setFormInput((prev) => ({ ...prev, signaturePlacements: next }));
    setCurrentUser((prev) => (prev ? { ...prev, signaturePlacements: next } : prev));

    if (placementSyncTimerRef.current) {
      clearTimeout(placementSyncTimerRef.current);
      placementSyncTimerRef.current = null;
    }

    if (immediate) {
      syncPlacementsToServer(next);
    } else {
      placementSyncTimerRef.current = setTimeout(() => {
        syncPlacementsToServer(next);
      }, 350);
    }
  };

  const handleApplyAllSignatures = async (silent = false) => {
    if (placementSyncTimerRef.current) {
      clearTimeout(placementSyncTimerRef.current);
      placementSyncTimerRef.current = null;
    }

    if (!authToken) return;
    try {
      const res = await fetch('/api/auth/signatures', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          teacherSignature: formInput.teacherSignature ?? '',
          headmasterSignature: formInput.headmasterSignature ?? '',
          schoolStamp: formInput.schoolStamp ?? '',
          signaturePlacements: formInput.signaturePlacements,
          syncModules: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        setFormInput((prev) => ({
          ...prev,
          teacherSignature: data.user.teacherSignature ?? prev.teacherSignature,
          headmasterSignature: data.user.headmasterSignature ?? prev.headmasterSignature,
          schoolStamp: data.user.schoolStamp ?? prev.schoolStamp,
          signaturePlacements: data.user.signaturePlacements ?? prev.signaturePlacements,
        }));
        await fetchModules(authToken);
        if (!silent) {
          showToast(
            'Perubahan TTD & Stempel diterapkan dan terhubung otomatis ke Modul Ajar, KKTP, Absensi, Soal, PDF & Word.',
          );
        }
      } else if (!res.ok && !silent) {
        showToast(data.error || 'Gagal menerapkan perubahan TTD & Stempel.');
      }
    } catch {
      if (!silent) {
        showToast('Gagal menghubungkan perubahan TTD & Stempel ke server.');
      }
    }
  };

  const handlePasswordChanged = (updatedUser: UserProfile) => {
    setCurrentUser(updatedUser);
    setViewMode(updatedUser.role === 'admin' && updatedUser.activeMode === 'admin' ? 'admin' : 'full');
    if (authToken) {
      fetchModules(authToken);
    }
    showToast('Kata sandi pribadi Anda berhasil diperbarui.');
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // ignore network error
      }
    }
    try {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    } catch {
      // ignore storage error
    }
    hasRestoredOrEditedModuleRef.current = false;
    setAuthToken(null);
    setCurrentUser(null);
    setEditingModuleId(null);
    setHasSavedOnce(false);
    setSavedModules([]);
    loadAppInfo();
  };

  const handleSwitchMode = async (mode: ActiveMode) => {
    if (!authToken || !currentUser || currentUser.role !== 'admin') return;
    try {
      const res = await fetch('/api/auth/switch-mode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        setViewMode(mode === 'admin' ? 'admin' : 'full');
        await fetchModules(authToken);
      }
    } catch {
      showToast('Gagal berpindah mode peran.');
    }
  };

  const waitForElementById = (id: string, timeoutMs = 2000): Promise<HTMLElement | null> =>
    new Promise((resolve) => {
      const start = Date.now();
      const check = () => {
        const el = document.getElementById(id);
        if (el) {
          resolve(el);
          return;
        }
        if (Date.now() - start >= timeoutMs) {
          resolve(null);
          return;
        }
        setTimeout(check, 40);
      };
      check();
    });

  const handleDownloadPdf = async (scope: PrintPdfScope) => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    showToast('Sedang menyiapkan file PDF, mohon tunggu...');
    try {
      const targetId = isLampiranPrintId(scope) ? scope : 'full-document-container';
      const alreadyMounted = Boolean(document.getElementById(targetId));

      if (!alreadyMounted) {
        setViewMode(scope === 'inti' && viewMode !== 'full' ? 'inti' : 'full');
        const found = await waitForElementById(targetId, 2000);
        if (!found) {
          showToast('Dokumen belum siap di layar. Silakan buka tampilan dokumen lalu coba lagi.');
          return;
        }
        await new Promise((r) => setTimeout(r, 80));
      }

      const fileName = await downloadScopedPdf(
        scope,
        syncedModule.input.materiPokok,
        syncedModule.input.kelas,
      );
      showToast(`File PDF berhasil diunduh: ${fileName}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat file PDF.';
      showToast(msg);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadCurrentViewPdf = async () => {
    if (
      viewMode === 'full' ||
      viewMode === 'inti' ||
      viewMode === 'archive' ||
      viewMode === 'interactive-media'
    ) {
      await handleDownloadPdf('inti');
      return;
    }
    if (downloadingPdf) return;
    const container = document.querySelector<HTMLElement>('main.print-only-container');
    if (!container) {
      showToast('Konten halaman belum siap untuk diunduh sebagai PDF.');
      return;
    }
    setDownloadingPdf(true);
    showToast('Sedang menyiapkan file PDF, mohon tunggu...');
    try {
      const viewPrefix =
        viewMode === 'kktp'
          ? 'KKTP'
          : viewMode === 'attendance'
            ? 'Absensi_Siswa'
            : viewMode === 'bank-soal'
              ? 'Bank_Soal_55'
              : viewMode === 'interactive-lkpd'
                ? 'LKPD_Interaktif'
                : 'Dokumen';
      const fileName = await downloadElementAsPdf(
        container,
        `${viewPrefix}_${syncedModule.input.materiPokok}_${syncedModule.input.kelas}`,
      );
      showToast(`File PDF berhasil diunduh: ${fileName}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat file PDF.';
      showToast(msg);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const scrollToSection = (sectionId: string) => {
    const coreSections = new Set([
      'sec-identitas',
      'sec-profil',
      'sec-desain',
      'sec-pengalaman',
      'sec-pertemuan-1',
      'sec-pertemuan-2',
      'sec-pertemuan-3',
      'sec-asesmen',
      'sec-glosarium',
    ]);
    if (viewMode !== 'inti' || !coreSections.has(sectionId)) {
      setViewMode('full');
    }
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleStartNewModule = () => {
    hasRestoredOrEditedModuleRef.current = true;
    setEditingModuleId(null);
    setHasSavedOnce(false);
    setEditMode(false);
    setIsNewModuleDraft(true);
    setFormInput((prev) => ({
      ...prev,
      capaianPembelajaran:
        prev.capaianPembelajaran.trim() ||
        getSuggestedCapaianPembelajaran(prev.mapel, prev.fase, prev.kelas, prev.materiPokok),
      tujuanPembelajaran:
        prev.tujuanPembelajaran.trim() && prev.tujuanPembelajaran.includes('\n')
          ? prev.tujuanPembelajaran
          : getSuggestedTujuanPembelajaran(prev.mapel, prev.kelas, prev.materiPokok, prev.jenjang),
      alurTujuanPembelajaran:
        (prev.alurTujuanPembelajaran || '').trim() ||
        getSuggestedAlurTujuanPembelajaran(
          prev.mapel,
          prev.fase,
          prev.kelas,
          prev.semester,
          prev.pertemuanCount,
          prev.materiPokok,
        ),
    }));
    setViewMode('full');
    setSettingsOpen(true);
  };

  const handleApplySettingsOnly = async (nextDraft: ModuleFormInput) => {
    hasRestoredOrEditedModuleRef.current = true;
    await handleApplyAllSignatures(true);
    const prevApplied = appliedCurriculumRef.current;
    const topicOrMapelChanged =
      isNewModuleDraft ||
      nextDraft.jenjang !== prevApplied.jenjang ||
      nextDraft.mapel !== prevApplied.mapel ||
      nextDraft.materiPokok.trim() !== prevApplied.materiPokok.trim();

    const structureChanged =
      topicOrMapelChanged ||
      nextDraft.kelas !== prevApplied.kelas ||
      nextDraft.semester !== prevApplied.semester;

    const pertemuanOrDesignChanged =
      nextDraft.pertemuanCount !== prevApplied.pertemuanCount ||
      nextDraft.capaianPembelajaran.trim() !== prevApplied.capaianPembelajaran.trim() ||
      nextDraft.tujuanPembelajaran.trim() !== prevApplied.tujuanPembelajaran.trim() ||
      (nextDraft.alurTujuanPembelajaran || '').trim() !== prevApplied.alurTujuanPembelajaran.trim();

    if (structureChanged) {
      const rebuiltContent = buildSubjectAwareModuleTemplate(nextDraft);
      const synced = syncModulePertemuanConsistency(nextDraft, rebuiltContent);
      const finalContent: GeneratedModuleContent = {
        ...synced.content,
        kktp: buildAutoKktpFromModule(synced.input, synced.content),
      };
      setFormInput(synced.input);
      setModuleContent(finalContent);
      const nextModId = topicOrMapelChanged ? null : editingModuleId;
      const nextSavedFlag = topicOrMapelChanged ? false : hasSavedOnce;
      if (topicOrMapelChanged) {
        setEditingModuleId(null);
        setHasSavedOnce(false);
      }
      if (currentUser) {
        persistActiveDraftNow(currentUser.id, synced.input, finalContent, nextModId, nextSavedFlag);
      }
      appliedCurriculumRef.current = {
        jenjang: synced.input.jenjang,
        mapel: synced.input.mapel,
        kelas: synced.input.kelas,
        semester: synced.input.semester,
        pertemuanCount: synced.input.pertemuanCount,
        materiPokok: synced.input.materiPokok,
        capaianPembelajaran: synced.input.capaianPembelajaran,
        tujuanPembelajaran: synced.input.tujuanPembelajaran,
        alurTujuanPembelajaran: synced.input.alurTujuanPembelajaran || '',
      };
      setIsNewModuleDraft(false);
      setSettingsOpen(false);
      setViewMode('full');
      showToast(
        `Modul Ajar, TP, ATP & seluruh lampiran ${synced.input.mapel} (${synced.input.kelas}, Sem ${synced.input.semester}, ${synced.input.pertemuanCount}x Pertemuan) berhasil diperbarui sesuai mapel.`,
      );
      return;
    }

    if (pertemuanOrDesignChanged) {
      const nextTpList = parseModuleLines(
        nextDraft.tujuanPembelajaran,
        getSuggestedTujuanPembelajaranList(
          nextDraft.mapel,
          nextDraft.kelas,
          nextDraft.materiPokok,
          nextDraft.jenjang,
        ),
      );
      const nextAtpList = parseModuleLines(
        nextDraft.alurTujuanPembelajaran,
        getSuggestedAtpList(
          nextDraft.mapel,
          nextDraft.fase,
          nextDraft.kelas,
          nextDraft.semester,
          nextDraft.pertemuanCount,
          nextDraft.materiPokok,
        ),
      );
      const baseUpdated: GeneratedModuleContent = {
        ...moduleContent,
        desainPembelajaran: {
          ...moduleContent.desainPembelajaran,
          tujuanPembelajaran: nextTpList,
          alurTujuanPembelajaran: nextAtpList,
        },
      };
      const synced = syncModulePertemuanConsistency(nextDraft, baseUpdated);
      const finalContent: GeneratedModuleContent = {
        ...synced.content,
        kktp: buildAutoKktpFromModule(synced.input, synced.content),
      };
      setFormInput(synced.input);
      setModuleContent(finalContent);
      if (currentUser) {
        persistActiveDraftNow(currentUser.id, synced.input, finalContent, editingModuleId, hasSavedOnce);
      }
      appliedCurriculumRef.current = {
        ...appliedCurriculumRef.current,
        pertemuanCount: synced.input.pertemuanCount,
        capaianPembelajaran: synced.input.capaianPembelajaran,
        tujuanPembelajaran: synced.input.tujuanPembelajaran,
        alurTujuanPembelajaran: synced.input.alurTujuanPembelajaran || '',
      };
      setIsNewModuleDraft(false);
      setSettingsOpen(false);
      setViewMode('full');
      showToast(
        `Rancangan ${synced.input.pertemuanCount}x Pertemuan, ATP, Pengalaman Belajar, LKPD, Absensi & Media Interaktif berhasil diselaraskan.`,
      );
      return;
    }

    const synced = syncModulePertemuanConsistency(nextDraft, moduleContent);
    const updatedIdentityContent: GeneratedModuleContent = {
      ...synced.content,
      kktp: buildAutoKktpFromModule(synced.input, synced.content),
    };
    setFormInput(synced.input);
    setModuleContent(updatedIdentityContent);
    if (currentUser) {
      persistActiveDraftNow(
        currentUser.id,
        synced.input,
        updatedIdentityContent,
        editingModuleId,
        hasSavedOnce,
      );
    }
    setIsNewModuleDraft(false);
    setSettingsOpen(false);
    showToast('Identitas, TTD & Stempel berhasil diterapkan ke seluruh dokumen.');
  };

  const handleGenerateModuleAI = async (nextDraft: ModuleFormInput) => {
    if (!authToken) return;
    setGenerating(true);
    try {
      const lightweightInput: ModuleFormInput = {
        ...nextDraft,
        teacherSignature: '',
        headmasterSignature: '',
        schoolStamp: '',
      };
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ input: lightweightInput }),
      });
      const rawText = await res.text();
      let data: { content?: GeneratedModuleContent; error?: string } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as { content?: GeneratedModuleContent; error?: string }) : {};
      } catch {
        data = {};
      }
      if (!res.ok || !data.content) {
        showToast(data.error || 'Gagal menyusun modul ajar.');
        return;
      }
      const generatedAtp =
        Array.isArray(data.content?.desainPembelajaran?.alurTujuanPembelajaran) &&
        data.content.desainPembelajaran.alurTujuanPembelajaran.length > 0
          ? data.content.desainPembelajaran.alurTujuanPembelajaran
          : getSuggestedAtpList(
              nextDraft.mapel,
              nextDraft.fase,
              nextDraft.kelas,
              nextDraft.semester,
              nextDraft.pertemuanCount,
              nextDraft.materiPokok,
            );
      const preSyncInput: ModuleFormInput = {
        ...nextDraft,
        tujuanPembelajaran:
          Array.isArray(data.content?.desainPembelajaran?.tujuanPembelajaran) &&
          data.content.desainPembelajaran.tujuanPembelajaran.length > 0
            ? data.content.desainPembelajaran.tujuanPembelajaran.join('\n')
            : nextDraft.tujuanPembelajaran,
        alurTujuanPembelajaran: generatedAtp.join('\n'),
      };
      const preSyncContent: GeneratedModuleContent = {
        ...data.content,
        desainPembelajaran: {
          ...data.content.desainPembelajaran,
          alurTujuanPembelajaran: generatedAtp,
        },
      };
      const synced = syncModulePertemuanConsistency(preSyncInput, preSyncContent);
      const syncedContent: GeneratedModuleContent = {
        ...synced.content,
        kktp: buildAutoKktpFromModule(synced.input, synced.content),
      };
      hasRestoredOrEditedModuleRef.current = true;
      setFormInput(synced.input);
      setModuleContent(syncedContent);

      let autoSavedId: number | null = null;
      let autoSavedFlag = false;
      try {
        const autoTitle = `${synced.input.materiPokok} (${synced.input.jenjang} ${synced.input.kelas} Sem ${synced.input.semester})`;
        const saveRes = await fetch('/api/modules', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            title: autoTitle,
            input: synced.input,
            content: syncedContent,
          }),
        });
        if (saveRes.ok) {
          const saveData = await saveRes.json();
          if (typeof saveData?.module?.id === 'number') {
            autoSavedId = saveData.module.id;
            autoSavedFlag = true;
            await fetchModules(authToken);
          }
        }
      } catch {
        // local draft still preserves the generated module
      }

      setEditingModuleId(autoSavedId);
      setHasSavedOnce(autoSavedFlag);
      if (currentUser) {
        persistActiveDraftNow(currentUser.id, synced.input, syncedContent, autoSavedId, autoSavedFlag);
      }
      setIsNewModuleDraft(false);
      appliedCurriculumRef.current = {
        jenjang: synced.input.jenjang,
        mapel: synced.input.mapel,
        kelas: synced.input.kelas,
        semester: synced.input.semester,
        pertemuanCount: synced.input.pertemuanCount,
        materiPokok: synced.input.materiPokok,
        capaianPembelajaran: synced.input.capaianPembelajaran,
        tujuanPembelajaran: synced.input.tujuanPembelajaran,
        alurTujuanPembelajaran: synced.input.alurTujuanPembelajaran || '',
      };
      setSettingsOpen(false);
      setViewMode('full');
      showToast(
        `Modul Ajar ${synced.input.mapel}, TP, ATP, KKTP & Lampiran Lengkap (${synced.input.jenjang} ${synced.input.kelas}, Sem ${synced.input.semester}, ${synced.input.pertemuanCount}x Pertemuan) berhasil disusun & tersimpan.`,
      );
    } catch {
      showToast('Terjadi gangguan jaringan saat menyusun modul.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveModuleToCloud = async () => {
    if (!authToken) return;
    setSaving(true);
    const synced = syncModulePertemuanConsistency(formInput, moduleContent);
    const title = `${synced.input.materiPokok} (${synced.input.jenjang} ${synced.input.kelas} Sem ${synced.input.semester})`;
    try {
      const url = editingModuleId ? `/api/modules/${editingModuleId}` : '/api/modules';
      const method = editingModuleId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          title,
          input: synced.input,
          content: synced.content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Gagal menyimpan modul ke server pusat.');
        return;
      }
      hasRestoredOrEditedModuleRef.current = true;
      setFormInput(synced.input);
      setModuleContent(synced.content);
      setEditingModuleId(data.module.id);
      setHasSavedOnce(true);
      if (currentUser) {
        persistActiveDraftNow(currentUser.id, synced.input, synced.content, data.module.id, true);
      }
      await fetchModules(authToken);
      showToast('Modul Ajar berhasil disimpan aman ke penyimpanan terpusat.');
    } catch {
      showToast('Gagal terhubung ke server penyimpanan.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyFullDocument = async () => {
    const el = document.getElementById('full-document-container');
    if (!el) return;
    await navigator.clipboard.writeText(el.innerText);
    showToast('Seluruh teks Modul Ajar & Lampiran berhasil disalin.');
  };

  const handleOpenSavedModule = (record: SavedModuleRecord) => {
    const fallbackAtp = getSuggestedAtpList(
      record.input.mapel,
      record.input.fase,
      record.input.kelas,
      record.input.semester,
      record.input.pertemuanCount,
      record.input.materiPokok,
    );
    const resolvedAtp =
      Array.isArray(record.content.desainPembelajaran?.alurTujuanPembelajaran) &&
      record.content.desainPembelajaran.alurTujuanPembelajaran.length > 0
        ? record.content.desainPembelajaran.alurTujuanPembelajaran
        : fallbackAtp;
    const resolvedTpText =
      Array.isArray(record.content.desainPembelajaran?.tujuanPembelajaran) &&
      record.content.desainPembelajaran.tujuanPembelajaran.length > 0
        ? record.content.desainPembelajaran.tujuanPembelajaran.join('\n')
        : record.input.tujuanPembelajaran;
    const resolvedInput: ModuleFormInput = {
      ...record.input,
      kotaTanggal:
        !record.input.kotaTanggal || record.input.kotaTanggal.trim() === 'Indonesia, November 2026'
          ? 'Ciomas, 15 Desember 2026'
          : record.input.kotaTanggal,
      tujuanPembelajaran: resolvedTpText,
      alurTujuanPembelajaran: record.input.alurTujuanPembelajaran || resolvedAtp.join('\n'),
      teacherSignature: currentUser?.teacherSignature || record.input.teacherSignature || '',
      headmasterSignature: currentUser?.headmasterSignature || record.input.headmasterSignature || '',
      schoolStamp: currentUser?.schoolStamp || record.input.schoolStamp || '',
      signaturePlacements: currentUser?.signaturePlacements || record.input.signaturePlacements,
    };
    const preSyncContent: GeneratedModuleContent = {
      ...record.content,
      desainPembelajaran: {
        ...record.content.desainPembelajaran,
        alurTujuanPembelajaran: resolvedAtp,
      },
    };
    const synced = syncModulePertemuanConsistency(resolvedInput, preSyncContent);
    hasRestoredOrEditedModuleRef.current = true;
    setFormInput(synced.input);
    setModuleContent(synced.content);
    setEditingModuleId(record.id);
    setHasSavedOnce(true);
    setIsNewModuleDraft(false);
    if (currentUser) {
      persistActiveDraftNow(currentUser.id, synced.input, synced.content, record.id, true);
    }
    appliedCurriculumRef.current = {
      jenjang: synced.input.jenjang,
      mapel: synced.input.mapel,
      kelas: synced.input.kelas,
      semester: synced.input.semester,
      pertemuanCount: synced.input.pertemuanCount,
      materiPokok: synced.input.materiPokok,
      capaianPembelajaran: synced.input.capaianPembelajaran,
      tujuanPembelajaran: synced.input.tujuanPembelajaran,
      alurTujuanPembelajaran: synced.input.alurTujuanPembelajaran || '',
    };
    setViewMode('full');
    showToast(`Membuka modul: ${record.title}`);
  };

  const handleConfirmDeleteModule = async () => {
    if (!authToken || !deleteModuleTarget) return;
    try {
      const res = await fetch(`/api/modules/${deleteModuleTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        if (editingModuleId === deleteModuleTarget.id) {
          setEditingModuleId(null);
        }
        setDeleteModuleTarget(null);
        await fetchModules(authToken);
        showToast('Modul ajar berhasil dihapus dari arsip pusat.');
      }
    } catch {
      showToast('Gagal menghapus modul ajar.');
    }
  };

  if (bootLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm font-medium text-slate-600">Memuat aplikasi Modul Ajar PAI SD/MI...</p>
      </div>
    );
  }

  if (!authToken || !currentUser || currentUser.mustChangePassword) {
    return (
      <AuthScreen
        adminClaimed={adminClaimed}
        defaultAdminName={defaultAdminName}
        defaultAdminEmail={defaultAdminEmail}
        pendingPasswordChangeUser={currentUser?.mustChangePassword ? currentUser : null}
        authToken={authToken}
        onAuthenticated={applyUserSession}
        onPasswordChanged={handlePasswordChanged}
        onCancelPasswordChange={handleLogout}
      />
    );
  }

  const effectiveAppUrl = appUrl || window.location.origin;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation Header — Exact design from reference link */}
      <header className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white shadow-xl sticky top-0 z-40 no-print border-b border-amber-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 flex items-center justify-center shadow-lg text-slate-950 shrink-0 overflow-hidden">
              {!profilePhotoError ? (
                <img
                  src={PROFILE_PHOTO_SRC}
                  alt="Foto Profil Yahya, S.Pd.I"
                  onError={() => setProfilePhotoError(true)}
                  className="w-full h-full object-cover object-top rounded-[10px]"
                />
              ) : (
                <BookOpen className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-500/30 whitespace-nowrap">
                  Kurikulum Merdeka
                </span>
                <span className="text-[10px] text-teal-200 hidden sm:inline whitespace-nowrap">
                  WA 085753674003
                </span>
              </div>
              <h1 className="font-serif-title font-bold text-base sm:text-xl tracking-wide text-amber-100 mt-0.5 truncate">
                MODUL AJAR SD/MI
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={handleSaveModuleToCloud}
              disabled={saving}
              className="px-3 sm:px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl text-xs sm:text-sm font-semibold transition shadow-md flex items-center gap-1.5 border border-blue-400/30 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <CloudUpload className="w-4 h-4 text-blue-200" />
              <span className="hidden lg:inline">{saving ? 'Menyimpan...' : 'Simpan Modul'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCurrentViewPdf}
              disabled={downloadingPdf}
              title="Download PDF Modul Ajar (A–F)"
              className="px-3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl text-xs sm:text-sm font-semibold transition shadow-md flex items-center gap-1.5 border border-emerald-400/30 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <FileDown className="w-4 h-4" />
              <span className="hidden xl:inline">{downloadingPdf ? 'Menyiapkan...' : 'PDF'}</span>
            </button>

            {hasSavedOnce && (
              <button
                type="button"
                onClick={() =>
                  exportModuleToWord(syncedModule.input, syncedModule.content, {
                    coreOnly: viewMode === 'inti',
                  })
                }
                className="px-3 py-2 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 rounded-xl text-xs sm:text-sm font-semibold transition shadow-md flex items-center gap-1.5 border border-blue-400/30 whitespace-nowrap cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span className="hidden xl:inline">Word</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="px-3 sm:px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs sm:text-sm font-bold transition shadow-md flex items-center gap-1.5 border border-amber-300/50 whitespace-nowrap cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              <span className="hidden sm:inline">Pengaturan &amp; Identitas</span>
            </button>

            <button
              type="button"
              onClick={handleCopyFullDocument}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs sm:text-sm font-medium transition shadow-md flex items-center gap-1.5 border border-slate-700 whitespace-nowrap cursor-pointer"
            >
              <Copy className="w-4 h-4 text-teal-400" />
              <span className="hidden lg:inline">Salin</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2 bg-emerald-800 hover:bg-emerald-700 text-emerald-100 rounded-xl text-xs sm:text-sm font-medium transition shadow-md flex items-center gap-1.5 border border-emerald-700 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden lg:inline">Cetak</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Keluar dari akun"
              className="px-3 py-2 bg-slate-950/70 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-slate-700 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Role & Quick Access Bar */}
      <div className="no-print bg-white/80 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-end gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {currentUser.role === 'admin' && (
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('admin')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    currentUser.activeMode === 'admin'
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Jadi Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('teacher')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    currentUser.activeMode === 'teacher'
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Jadi Guru</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setViewMode('archive')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                viewMode === 'archive'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Archive className="w-3.5 h-3.5 text-emerald-700" />
              <span>Arsip Tersimpan ({savedModules.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-700" />
              <span>Bagikan Link</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'admin' && currentUser.role === 'admin' ? (
        <AdminDashboard
          authToken={authToken}
          appUrl={effectiveAppUrl}
          currentUser={currentUser}
          modules={savedModules}
          onSwitchToTeacherMode={() => handleSwitchMode('teacher')}
          onOpenModule={handleOpenSavedModule}
          onRefreshModules={() => fetchModules(authToken)}
        />
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow flex flex-col md:flex-row gap-8 w-full">
          {/* Left Sticky Sidebar Navigation — Exact match to reference */}
          <aside className="w-full md:w-72 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/80 p-5 flex-shrink-0 h-fit md:sticky md:top-24 no-print">
            <div className="mb-4 px-2 pb-3 border-b border-slate-100">
              <span className="text-[10px] font-extrabold text-amber-600 uppercase tracking-widest bg-amber-50 px-2 py-1 rounded-md border border-amber-200/60 block w-fit mb-1">
                Navigasi Dokumen
              </span>
              <h2 className="font-serif-title font-bold text-slate-900 text-sm">Pusat Kendali Modul</h2>
            </div>

            <nav className="space-y-1.5">
              <button
                type="button"
                onClick={() => setViewMode('full')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  viewMode === 'full'
                    ? 'text-emerald-900 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Dokumen Utuh (A–G + Lampiran)</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('inti')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  viewMode === 'inti'
                    ? 'text-emerald-900 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Modul Ajar Inti (A–F)</span>
              </button>

              <div className="pt-3 pb-1 px-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Lompat Ke Bab Utama:
                </span>
              </div>

              {[
                { id: 'sec-identitas', label: 'A. Identitas Modul Ajar', icon: IdCard },
                { id: 'sec-profil', label: 'B. Dimensi Profil Lulusan', icon: Award },
                { id: 'sec-desain', label: 'C. Desain Pembelajaran', icon: Compass },
                { id: 'sec-pengalaman', label: 'D. Pengalaman Belajar', icon: Presentation },
                { id: 'sec-asesmen', label: 'E. Asesmen Pembelajaran', icon: ClipboardCheck },
                { id: 'sec-glosarium', label: 'F. Glosarium, Pustaka & TTD', icon: BookMarked },
                { id: 'sec-lampiran', label: 'G. Lampiran Lengkap (1–9)', icon: Paperclip },
              ].map((nav) => {
                const Icon = nav.icon;
                const isPengalaman = nav.id === 'sec-pengalaman';
                return (
                  <React.Fragment key={nav.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(nav.id)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 transition pl-5 cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{nav.label}</span>
                      </span>
                      {isPengalaman && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 tabular-nums shrink-0">
                          {syncedModule.input.pertemuanCount}x
                        </span>
                      )}
                    </button>
                    {isPengalaman && (
                      <div className="pl-9 pr-2 space-y-1 pb-1">
                        {syncedModule.content.pengalamanBelajar.pertemuanList.map((p) => (
                          <button
                            key={p.pertemuanKe}
                            type="button"
                            onClick={() => scrollToSection(`sec-pertemuan-${p.pertemuanKe}`)}
                            title={p.judulPertemuan}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100 border border-emerald-200/70 transition text-left cursor-pointer"
                          >
                            <span className="font-bold tabular-nums shrink-0">
                              Pertemuan {p.pertemuanKe}:
                            </span>
                            <span className="truncate text-slate-700">{p.judulPertemuan}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            {/* Menu Lampiran Terstruktur (1 - 9) */}
            <div className="px-1 space-y-1 mt-4">
              <span className="text-[10px] font-extrabold text-teal-700 uppercase tracking-widest bg-teal-50 px-2 py-1 rounded-md border border-teal-200/60 block w-fit mb-2">
                Daftar Lampiran (1–9)
              </span>
              {(
                [
                  { id: 'lampiran-asesmen-diagnostik', label: '1. Asesmen Diagnostik', icon: ClipboardCheck },
                  { id: 'lampiran-penilaian-sikap', label: '2. Penilaian Sikap (Non-Tes)', icon: UserCheck },
                  {
                    id: 'lampiran-asesmen-formatif',
                    label: getSubjectProfile(syncedModule.input.mapel).sidebarLampiran3Label,
                    icon: ClipboardList,
                  },
                  { id: 'lampiran-asesmen-sumatif', label: '4. Asesmen Sumatif & Kinerja', icon: Award },
                  { id: 'lampiran-refleksi', label: '5. Refleksi & Umpan Balik', icon: MessageSquare },
                  { id: 'lampiran-materi', label: '6. Materi Pembelajaran Lengkap', icon: BookOpen },
                  { id: 'lampiran-media', label: '7. Media Pembelajaran Digital', icon: Laptop },
                  { id: 'lampiran-lkpd-cetak', label: '8. Lembar Kerja (LKPD) & Rubrik', icon: FileText },
                  { id: 'lampiran-pengayaan', label: '9. Pengayaan & Remedial', icon: ArrowUpRight },
                ] as { id: LampiranPrintId; label: string; icon: typeof ClipboardCheck }[]
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.id} className="flex items-center gap-1 group">
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className="flex-1 min-w-0 flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100/80 transition text-left cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf(item.id)}
                      disabled={downloadingPdf}
                      title={`Download PDF ${item.label} (hanya lampiran ini)`}
                      className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold text-emerald-800 bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer disabled:opacity-50"
                    >
                      <FileDown className="w-3 h-3 text-emerald-700" />
                      <span>PDF</span>
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => setViewMode('interactive-lkpd')}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition border mt-3 shadow-sm cursor-pointer ${
                  viewMode === 'interactive-lkpd'
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : 'text-amber-900 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border-amber-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <FilePenLine className="w-4 h-4 text-amber-600" />
                  <span>Formulir LKPD Interaktif</span>
                </span>
                <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
                  Isi Form
                </span>
              </button>

              {/* Perangkat Otomatis Terhubung Materi */}
              <div className="pt-4 pb-1 px-1">
                <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-widest bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200/80 block w-fit mb-2">
                  Perangkat Otomatis Guru
                </span>
              </div>

              <button
                type="button"
                onClick={() => setViewMode('kktp')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition border shadow-sm cursor-pointer ${
                  viewMode === 'kktp'
                    ? 'bg-emerald-700 border-emerald-800 text-white'
                    : 'text-emerald-950 bg-emerald-50/80 hover:bg-emerald-100 border-emerald-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Target className={`w-4 h-4 shrink-0 ${viewMode === 'kktp' ? 'text-amber-300' : 'text-emerald-700'}`} />
                  <span>KKTP Otomatis</span>
                </span>
                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${
                    viewMode === 'kktp' ? 'bg-amber-400 text-slate-950' : 'bg-emerald-700 text-white'
                  }`}
                >
                  Auto
                </span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('attendance')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition border shadow-sm cursor-pointer ${
                  viewMode === 'attendance'
                    ? 'bg-teal-700 border-teal-800 text-white'
                    : 'text-teal-950 bg-teal-50/80 hover:bg-teal-100 border-teal-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Users className={`w-4 h-4 shrink-0 ${viewMode === 'attendance' ? 'text-amber-300' : 'text-teal-700'}`} />
                  <span>Absensi Siswa</span>
                </span>
                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tabular-nums ${
                    viewMode === 'attendance' ? 'bg-amber-400 text-slate-950' : 'bg-teal-700 text-white'
                  }`}
                >
                  {syncedModule.input.pertemuanCount}x
                </span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('bank-soal')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition border shadow-sm cursor-pointer ${
                  viewMode === 'bank-soal'
                    ? 'bg-slate-900 border-slate-950 text-white'
                    : 'text-slate-900 bg-gradient-to-r from-amber-50 to-emerald-50 hover:from-amber-100 hover:to-emerald-100 border-amber-300'
                }`}
              >
                <span className="flex items-center gap-2 text-left">
                  <ListChecks className={`w-4 h-4 shrink-0 ${viewMode === 'bank-soal' ? 'text-amber-400' : 'text-amber-600'}`} />
                  <span>Kisi-Kisi &amp; 50 PG + 5 Esai</span>
                </span>
                <span className="text-[9px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full uppercase">
                  55 Soal
                </span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('interactive-media')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition border shadow-sm cursor-pointer ${
                  viewMode === 'interactive-media'
                    ? 'bg-emerald-800 border-emerald-900 text-white'
                    : 'text-emerald-950 bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 border-emerald-300'
                }`}
              >
                <span className="flex items-center gap-2 text-left">
                  <MonitorPlay
                    className={`w-4 h-4 shrink-0 ${
                      viewMode === 'interactive-media' ? 'text-amber-300' : 'text-emerald-700'
                    }`}
                  />
                  <span>Media Pembelajaran Interaktif</span>
                </span>
                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase shrink-0 ${
                    viewMode === 'interactive-media'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-emerald-700 text-white'
                  }`}
                >
                  Interaktif
                </span>
              </button>
            </div>

            <hr className="my-5 border-slate-200" />

            {/* Quick Sidebar Actions */}
            <div className="px-1 space-y-2.5">
              <button
                type="button"
                onClick={handleStartNewModule}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Buat Modul Baru</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsNewModuleDraft(false);
                  setSettingsOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Susun / Ubah Modul AI</span>
              </button>
              <button
                type="button"
                onClick={handleSaveModuleToCloud}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer disabled:opacity-60"
              >
                <CloudUpload className="w-4 h-4" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Modul Aman'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  exportModuleToWord(syncedModule.input, syncedModule.content, { coreOnly: true })
                }
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-xl text-xs font-bold transition border border-emerald-200 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                <span>Download Word Inti (A–F)</span>
              </button>
              <button
                type="button"
                onClick={() => exportModuleToWord(syncedModule.input, syncedModule.content)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-900 rounded-xl text-xs font-bold transition border border-blue-200 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-blue-700" />
                <span>Download Word Lengkap (.doc)</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPdf('inti')}
                disabled={downloadingPdf}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-950 rounded-xl text-xs font-bold transition border border-teal-300 cursor-pointer disabled:opacity-60"
              >
                <FileDown className="w-4 h-4 text-teal-700" />
                <span>{downloadingPdf ? 'Menyiapkan PDF...' : 'Download PDF Modul Ajar (A–F)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition border border-slate-300 cursor-pointer"
              >
                <Sliders className="w-4 h-4 text-slate-500" />
                <span>Pengaturan &amp; Identitas</span>
              </button>
            </div>
          </aside>

          {/* Main Content Panel — Exact glass-card styling */}
          <main className="print-only-container flex-grow bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/80 p-6 md:p-10 custom-scrollbar">
            {viewMode === 'archive' ? (
              <div className="space-y-6">
                <div className="border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif-title text-xl font-bold text-slate-900">
                      Arsip Modul Ajar &amp; LKPD Terpusat
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Klik Buka Modul untuk menyunting, mencetak, atau mengunduh ulang dalam format Word/PDF.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleStartNewModule}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      <span>Buat Modul Baru</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('full')}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Kembali ke Dokumen
                    </button>
                  </div>
                </div>

                {savedModules.length === 0 ? (
                  <div className="p-10 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <Archive className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="font-bold text-slate-800 text-sm">Belum ada modul tersimpan</p>
                    <p className="text-xs text-slate-500">
                      Klik tombol Simpan Modul di bilah atas untuk menyimpan perangkat ajar Anda ke penyimpanan online terpusat.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedModules.map((mod) => (
                      <div
                        key={mod.id}
                        className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="text-[11px] font-bold text-emerald-800 tabular-nums">
                            {mod.jenjang} · {mod.kelas} · Semester {mod.semester} · {mod.pertemuanCount}x Pertemuan
                          </p>
                          <h3 className="font-serif-title font-bold text-base text-slate-900">
                            {mod.title}
                          </h3>
                          <p className="text-xs text-slate-600">{mod.mapel}</p>
                          <p className="text-[11px] text-slate-500">
                            Penyusun: {mod.teacherName} ({mod.schoolName})
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200">
                          <button
                            type="button"
                            onClick={() => handleOpenSavedModule(mod)}
                            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl cursor-pointer"
                          >
                            Buka &amp; Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteModuleTarget(mod)}
                            className="inline-flex items-center gap-1 px-3 py-2 border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-xl cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : viewMode === 'interactive-lkpd' ? (
              <InteractiveLkpdView input={syncedModule.input} content={syncedModule.content} />
            ) : viewMode === 'kktp' ? (
              <KktpView
                authToken={authToken}
                input={syncedModule.input}
                content={syncedModule.content}
                onUpdateKktp={(nextKktp: KktpData) =>
                  setModuleContent((prev) => ({ ...prev, kktp: nextKktp }))
                }
                onNotify={showToast}
              />
            ) : viewMode === 'attendance' ? (
              <AbsensiSiswaView
                authToken={authToken}
                input={syncedModule.input}
                content={syncedModule.content}
                onNotify={showToast}
              />
            ) : viewMode === 'bank-soal' ? (
              <BankSoalView
                authToken={authToken}
                input={syncedModule.input}
                content={syncedModule.content}
                onUpdateBankSoal={(bank: BankSoalData) =>
                  setModuleContent((prev) => ({ ...prev, bankSoal50: bank }))
                }
                onNotify={showToast}
              />
            ) : viewMode === 'interactive-media' ? (
              <InteractiveMediaView
                authToken={authToken}
                input={syncedModule.input}
                content={syncedModule.content}
                onNotify={showToast}
                initialSid={mediaSid}
                onSidChange={setMediaSid}
                onJumpToView={(mode) => setViewMode(mode)}
              />
            ) : (
              <ModuleDocumentView
                input={syncedModule.input}
                content={syncedModule.content}
                editMode={editMode}
                onToggleEditMode={() => setEditMode((prev) => !prev)}
                onOpenInteractiveMedia={() => setViewMode('interactive-media')}
                onDownloadPdf={handleDownloadPdf}
                mode={viewMode === 'inti' ? 'inti' : 'full'}
              />
            )}
          </main>
        </div>
      )}

      {/* Toast Notification Box */}
      {toastMsg && (
        <div className="no-print fixed bottom-6 right-6 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 z-50 border border-slate-700">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMsg}</span>
        </div>
      )}

      {/* Pengaturan & Generator Modal */}
      <SettingsModal
        open={settingsOpen}
        value={syncedModule.input}
        appliedSnapshot={appliedCurriculumRef.current}
        generating={generating}
        isNewModuleDraft={isNewModuleDraft}
        onSaveSignatureAsset={handleSaveSignatureAsset}
        onSavePlacements={handleSaveSignaturePlacements}
        onApplySignatures={() => handleApplyAllSignatures(false)}
        onNotify={showToast}
        onClose={() => {
          setIsNewModuleDraft(false);
          setSettingsOpen(false);
        }}
        onApplyOnly={handleApplySettingsOnly}
        onApplyAndGenerateAI={handleGenerateModuleAI}
      />

      {/* Share Permanent App Link Modal */}
      {shareOpen && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="font-serif-title text-lg font-bold text-slate-900">
                Bagikan Link Aplikasi Permanen
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Tautan tunggal ini berlaku selamanya untuk login Admin dan Guru PAI, Rumpun Agama &amp; Bahasa Arab SD/MI dari mana saja dan kapan saja. Setiap pembaruan aplikasi otomatis aktif di tautan ini.
            </p>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 break-all">
              {effectiveAppUrl}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(effectiveAppUrl);
                  setCopiedShareLink(true);
                  setTimeout(() => setCopiedShareLink(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl cursor-pointer"
              >
                {copiedShareLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedShareLink ? 'Link Tersalin' : 'Salin Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const text = `Link Resmi Aplikasi MODUL AJAR SD/MI (Permanen & Update Otomatis):\n${effectiveAppUrl}\n\nMasuk menggunakan email dan sandi yang telah didaftarkan Admin.`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-emerald-700 text-emerald-900 hover:bg-emerald-50 text-xs sm:text-sm font-bold rounded-xl cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Kirim ke WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-medium rounded-xl cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Module Confirmation Modal */}
      {deleteModuleTarget && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-serif-title text-lg font-bold text-slate-900 mb-1">
              Hapus Modul Ajar dari Arsip?
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              Modul <span className="font-semibold text-slate-900">{deleteModuleTarget.title}</span> akan dihapus permanen dari penyimpanan terpusat.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteModuleTarget(null)}
                className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteModule}
                className="px-4 py-2 text-sm font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
