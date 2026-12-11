import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Eraser,
  Eye,
  Feather,
  Loader2,
  Minus,
  Move,
  PenTool,
  Plus,
  RotateCcw,
  Stamp,
  Trash2,
  Upload,
  UserCheck,
  Wand2,
} from 'lucide-react';
import type { ModuleFormInput, SignaturePlacement, SignaturePlacementMap } from '../types/module';
import {
  cleanImageDataUrl,
  isSafeImageDataUrl,
  readImageFileAsPngDataUrl,
  recolorImageDataUrl,
  tidyImageDataUrl,
} from '../utils/imageBackgroundRemover';
import { PengesahanSignaturesBlock } from './PengesahanSignaturesBlock';
import { SignatureDrawModal } from './SignatureDrawModal';
import { StampCleanModal } from './StampCleanModal';

export type SignatureAssetKey = 'headmasterSignature' | 'schoolStamp' | 'teacherSignature';

export const DEFAULT_PLACEMENTS: SignaturePlacementMap = {
  headmasterSignature: { scale: 100, offsetX: 0, offsetY: 0 },
  schoolStamp: { scale: 100, offsetX: 0, offsetY: 0 },
  teacherSignature: { scale: 100, offsetX: 0, offsetY: 0 },
};

interface SignatureUploadPanelProps {
  headmasterSignature?: string;
  schoolStamp?: string;
  teacherSignature?: string;
  placements?: SignaturePlacementMap;
  previewInput?: ModuleFormInput;
  onSaveAsset: (key: SignatureAssetKey, dataUrl: string) => Promise<void> | void;
  onSavePlacements?: (next: SignaturePlacementMap, immediate?: boolean) => void;
  onApplyAll?: () => Promise<void> | void;
  onError?: (msg: string) => void;
}

export const SignatureUploadPanel: React.FC<SignatureUploadPanelProps> = ({
  headmasterSignature,
  schoolStamp,
  teacherSignature,
  placements,
  previewInput,
  onSaveAsset,
  onSavePlacements,
  onApplyAll,
  onError,
}) => {
  const [processingKey, setProcessingKey] = useState<SignatureAssetKey | null>(null);
  const [autoRemovePaper, setAutoRemovePaper] = useState(true);
  const [drawTarget, setDrawTarget] = useState<'headmasterSignature' | 'teacherSignature' | null>(null);
  const [stampCleanOpen, setStampCleanOpen] = useState(false);
  const [selectedObj, setSelectedObj] = useState<SignatureAssetKey>('teacherSignature');
  const [applyingAll, setApplyingAll] = useState(false);
  const [appliedDone, setAppliedDone] = useState(false);

  const inputRefs = useRef<Record<SignatureAssetKey, HTMLInputElement | null>>({
    headmasterSignature: null,
    schoolStamp: null,
    teacherSignature: null,
  });

  const currentPlacements: SignaturePlacementMap = {
    headmasterSignature: placements?.headmasterSignature ?? DEFAULT_PLACEMENTS.headmasterSignature,
    schoolStamp: placements?.schoolStamp ?? DEFAULT_PLACEMENTS.schoolStamp,
    teacherSignature: placements?.teacherSignature ?? DEFAULT_PLACEMENTS.teacherSignature,
  };

  const activePlacement: SignaturePlacement = currentPlacements[selectedObj];

  const handleFileSelected = async (
    key: SignatureAssetKey,
    kind: 'signature' | 'stamp',
    file?: File | null,
  ) => {
    if (!file) return;
    setProcessingKey(key);
    try {
      const rawPng = await readImageFileAsPngDataUrl(file, kind);
      const outputPng = autoRemovePaper ? await cleanImageDataUrl(rawPng, kind, 72) : rawPng;
      await onSaveAsset(key, outputPng);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses gambar tanda tangan.';
      onError?.(msg);
    } finally {
      setProcessingKey(null);
      const el = inputRefs.current[key];
      if (el) el.value = '';
    }
  };

  const handleAutoRemoveToggle = async (checked: boolean) => {
    setAutoRemovePaper(checked);
    if (!checked) return;

    const assets: Array<{ key: SignatureAssetKey; kind: 'signature' | 'stamp'; val?: string }> = [
      { key: 'headmasterSignature', kind: 'signature', val: headmasterSignature },
      { key: 'schoolStamp', kind: 'stamp', val: schoolStamp },
      { key: 'teacherSignature', kind: 'signature', val: teacherSignature },
    ];
    for (const item of assets) {
      if (isSafeImageDataUrl(item.val)) {
        setProcessingKey(item.key);
        try {
          const cleaned = await cleanImageDataUrl(item.val, item.kind, 72);
          await onSaveAsset(item.key, cleaned);
        } catch {
          // ignore individual asset error
        } finally {
          setProcessingKey(null);
        }
      }
    }
  };

  const handleTidy = async (key: SignatureAssetKey, kind: 'signature' | 'stamp', val?: string) => {
    if (!isSafeImageDataUrl(val)) {
      onError?.('Silakan unggah atau tulis gambar terlebih dahulu sebelum merapikan.');
      return;
    }
    setProcessingKey(key);
    try {
      const tidied = await tidyImageDataUrl(val, kind);
      await onSaveAsset(key, tidied);
    } catch {
      onError?.('Gagal merapikan gambar.');
    } finally {
      setProcessingKey(null);
    }
  };

  const handleRecolor = async (key: SignatureAssetKey, hex: string, val?: string) => {
    if (!isSafeImageDataUrl(val)) {
      onError?.('Silakan unggah atau tulis gambar terlebih dahulu sebelum mengubah warna.');
      return;
    }
    setProcessingKey(key);
    try {
      const recolored = await recolorImageDataUrl(val, hex);
      await onSaveAsset(key, recolored);
    } catch {
      onError?.('Gagal mengubah warna gambar.');
    } finally {
      setProcessingKey(null);
    }
  };

  const handleClear = async (key: SignatureAssetKey) => {
    setProcessingKey(key);
    try {
      await onSaveAsset(key, '');
    } finally {
      setProcessingKey(null);
    }
  };

  const updateSelectedPlacement = (patch: Partial<SignaturePlacement>, immediate = false) => {
    if (!onSavePlacements) return;
    const updated: SignaturePlacementMap = {
      ...currentPlacements,
      [selectedObj]: {
        scale: Math.max(40, Math.min(200, patch.scale ?? activePlacement.scale)),
        offsetX: Math.max(-100, Math.min(100, patch.offsetX ?? activePlacement.offsetX)),
        offsetY: Math.max(-80, Math.min(80, patch.offsetY ?? activePlacement.offsetY)),
      },
    };
    onSavePlacements(updated, immediate);
  };

  const handleResetItem = () => {
    if (!onSavePlacements) return;
    onSavePlacements(
      {
        ...currentPlacements,
        [selectedObj]: { scale: 100, offsetX: 0, offsetY: 0 },
      },
      true,
    );
  };

  const handleResetAll = () => {
    if (!onSavePlacements) return;
    onSavePlacements(DEFAULT_PLACEMENTS, true);
  };

  const mergedPreviewInput: ModuleFormInput | null = previewInput
    ? {
        ...previewInput,
        headmasterSignature: headmasterSignature || previewInput.headmasterSignature || '',
        schoolStamp: schoolStamp || previewInput.schoolStamp || '',
        teacherSignature: teacherSignature || previewInput.teacherSignature || '',
        signaturePlacements: currentPlacements,
      }
    : null;

  const hasKepsek = isSafeImageDataUrl(headmasterSignature);
  const hasStamp = isSafeImageDataUrl(schoolStamp);
  const hasTeacher = isSafeImageDataUrl(teacherSignature);
  const hasAnyAsset = hasKepsek || hasStamp || hasTeacher;

  return (
    <div className="bg-slate-50/85 border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header Row matching reference screenshot */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="space-y-0.5">
          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
            TTD Kepala Sekolah, Stempel Sekolah &amp; TTD Guru Mapel
          </h4>
          <p className="text-[11px] text-slate-600">
            Otomatis menyatu rapi tanpa kotak latar di Lembar Pengesahan, Absensi, Nilai KKTP, PDF &amp; Word.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5 shadow-2xs cursor-pointer select-none shrink-0">
          <input
            type="checkbox"
            checked={autoRemovePaper}
            onChange={(e) => handleAutoRemoveToggle(e.target.checked)}
            className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
          />
          <span className="text-xs font-semibold text-slate-800">Hapus latar kertas otomatis</span>
        </label>
      </div>

      {/* 3 Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Card 1: TTD Kepala Sekolah */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 leading-tight">
              <Feather className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>TTD Kepala Sekolah</span>
            </span>
            {hasKepsek && (
              <button
                type="button"
                disabled={processingKey === 'headmasterSignature'}
                onClick={() => handleClear('headmasterSignature')}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-md border border-rose-200/80 cursor-pointer disabled:opacity-40 shrink-0"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <div className="h-24 rounded-lg border border-slate-200/80 bg-slate-50/50 flex items-center justify-center p-2 overflow-hidden">
            {processingKey === 'headmasterSignature' ? (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses...</span>
              </div>
            ) : hasKepsek ? (
              <img
                src={headmasterSignature}
                alt="Pratinjau Tanda Tangan Kepala Sekolah"
                className="max-h-20 max-w-full object-contain"
              />
            ) : (
              <span className="text-[11px] text-slate-400 text-center px-2">
                Belum ada TTD Kepsek
              </span>
            )}
          </div>

          <input
            ref={(el) => {
              inputRefs.current.headmasterSignature = el;
            }}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFileSelected('headmasterSignature', 'signature', e.target.files?.[0])}
          />

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={processingKey === 'headmasterSignature'}
                onClick={() => inputRefs.current.headmasterSignature?.click()}
                className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5 text-emerald-700" />
                <span>{hasKepsek ? 'Ganti' : 'Upload'}</span>
              </button>
              <button
                type="button"
                disabled={processingKey === 'headmasterSignature'}
                onClick={() => setDrawTarget('headmasterSignature')}
                className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-semibold cursor-pointer"
              >
                <PenTool className="w-3.5 h-3.5 text-slate-500" />
                <span>Tulis</span>
              </button>
            </div>

            {hasKepsek && (
              <div className="flex items-center justify-between gap-1 px-0.5 text-[11px]">
                <button
                  type="button"
                  disabled={processingKey === 'headmasterSignature'}
                  onClick={() => handleTidy('headmasterSignature', 'signature', headmasterSignature)}
                  className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer disabled:opacity-40"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Rapikan</span>
                </button>
                <button
                  type="button"
                  disabled={processingKey === 'headmasterSignature'}
                  onClick={() => handleRecolor('headmasterSignature', '#0f172a', headmasterSignature)}
                  className="inline-flex items-center gap-1 text-slate-800 hover:text-slate-950 font-medium cursor-pointer disabled:opacity-40"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 inline-block" />
                  <span>Hitam</span>
                </button>
                <button
                  type="button"
                  disabled={processingKey === 'headmasterSignature'}
                  onClick={() => handleRecolor('headmasterSignature', '#1d4ed8', headmasterSignature)}
                  className="inline-flex items-center gap-1 text-slate-800 hover:text-blue-700 font-medium cursor-pointer disabled:opacity-40"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                  <span>Biru</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Stempel Sekolah */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 leading-tight">
              <Stamp className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>Stempel Sekolah</span>
            </span>
            {hasStamp && (
              <button
                type="button"
                disabled={processingKey === 'schoolStamp'}
                onClick={() => handleClear('schoolStamp')}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-md border border-rose-200/80 cursor-pointer disabled:opacity-40 shrink-0"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <div className="h-24 rounded-lg border border-slate-200/80 bg-slate-50/50 flex items-center justify-center p-2 overflow-hidden">
            {processingKey === 'schoolStamp' ? (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-700">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Membersihkan...</span>
              </div>
            ) : hasStamp ? (
              <img
                src={schoolStamp}
                alt="Pratinjau Stempel Sekolah"
                className="max-h-20 max-w-full object-contain"
              />
            ) : (
              <span className="text-[11px] text-slate-400 text-center px-2">
                Belum ada Stempel
              </span>
            )}
          </div>

          <input
            ref={(el) => {
              inputRefs.current.schoolStamp = el;
            }}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFileSelected('schoolStamp', 'stamp', e.target.files?.[0])}
          />

          <div className="space-y-2">
            <button
              type="button"
              disabled={processingKey === 'schoolStamp'}
              onClick={() => inputRefs.current.schoolStamp?.click()}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-700" />
              <span>{hasStamp ? 'Ganti Stempel' : 'Upload Stempel'}</span>
            </button>

            {hasStamp && (
              <>
                <div className="flex items-center justify-between gap-1 px-0.5 text-[11px]">
                  <button
                    type="button"
                    disabled={processingKey === 'schoolStamp'}
                    onClick={() => handleTidy('schoolStamp', 'stamp', schoolStamp)}
                    className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer disabled:opacity-40"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Rapikan</span>
                  </button>
                  <button
                    type="button"
                    disabled={processingKey === 'schoolStamp'}
                    onClick={() => handleRecolor('schoolStamp', '#7c3aed', schoolStamp)}
                    className="inline-flex items-center gap-1 text-slate-800 hover:text-violet-700 font-medium cursor-pointer disabled:opacity-40"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" />
                    <span>Ungu</span>
                  </button>
                  <button
                    type="button"
                    disabled={processingKey === 'schoolStamp'}
                    onClick={() => handleRecolor('schoolStamp', '#1d4ed8', schoolStamp)}
                    className="inline-flex items-center gap-1 text-slate-800 hover:text-blue-700 font-medium cursor-pointer disabled:opacity-40"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                    <span>Biru</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={processingKey === 'schoolStamp'}
                  onClick={() => setStampCleanOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 bg-amber-50/70 hover:bg-amber-100 text-amber-950 border border-amber-300 rounded-xl text-[11px] font-semibold cursor-pointer disabled:opacity-45 leading-tight text-center"
                >
                  <Eraser className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                  <span>Hapus Noda &amp; Atur Kebersihan</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Card 3: TTD Guru Mapel */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 leading-tight">
              <UserCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>TTD Guru Mapel</span>
            </span>
            {hasTeacher && (
              <button
                type="button"
                disabled={processingKey === 'teacherSignature'}
                onClick={() => handleClear('teacherSignature')}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-md border border-rose-200/80 cursor-pointer disabled:opacity-40 shrink-0"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <div className="h-24 rounded-lg border border-slate-200/80 bg-slate-50/50 flex items-center justify-center p-2 overflow-hidden">
            {processingKey === 'teacherSignature' ? (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses...</span>
              </div>
            ) : hasTeacher ? (
              <img
                src={teacherSignature}
                alt="Pratinjau Tanda Tangan Guru Mata Pelajaran"
                className="max-h-20 max-w-full object-contain"
              />
            ) : (
              <span className="text-[11px] text-slate-400 text-center px-2">
                Belum ada TTD Guru
              </span>
            )}
          </div>

          <input
            ref={(el) => {
              inputRefs.current.teacherSignature = el;
            }}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFileSelected('teacherSignature', 'signature', e.target.files?.[0])}
          />

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={processingKey === 'teacherSignature'}
                onClick={() => inputRefs.current.teacherSignature?.click()}
                className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5 text-emerald-700" />
                <span>{hasTeacher ? 'Ganti' : 'Upload'}</span>
              </button>
              <button
                type="button"
                disabled={processingKey === 'teacherSignature'}
                onClick={() => setDrawTarget('teacherSignature')}
                className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-semibold cursor-pointer"
              >
                <PenTool className="w-3.5 h-3.5 text-slate-500" />
                <span>Tulis</span>
              </button>
            </div>

            {hasTeacher && (
              <div className="flex items-center justify-between gap-1 px-0.5 text-[11px]">
                <button
                  type="button"
                  disabled={processingKey === 'teacherSignature'}
                  onClick={() => handleTidy('teacherSignature', 'signature', teacherSignature)}
                  className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer disabled:opacity-40"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Rapikan</span>
                </button>
                <button
                  type="button"
                  disabled={processingKey === 'teacherSignature'}
                  onClick={() => handleRecolor('teacherSignature', '#0f172a', teacherSignature)}
                  className="inline-flex items-center gap-1 text-slate-800 hover:text-slate-950 font-medium cursor-pointer disabled:opacity-40"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 inline-block" />
                  <span>Hitam</span>
                </button>
                <button
                  type="button"
                  disabled={processingKey === 'teacherSignature'}
                  onClick={() => handleRecolor('teacherSignature', '#1d4ed8', teacherSignature)}
                  className="inline-flex items-center gap-1 text-slate-800 hover:text-blue-700 font-medium cursor-pointer disabled:opacity-40"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                  <span>Biru</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Atur Posisi & Ukuran TTD / Stempel */}
      {onSavePlacements && (
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 space-y-3 shadow-2xs">
          <div className="space-y-2">
            <div>
              <h5 className="font-bold text-slate-900 text-xs sm:text-sm inline-flex items-center gap-1.5">
                <Move className="w-3.5 h-3.5 text-emerald-700" />
                <span>Atur Posisi &amp; Ukuran TTD / Stempel</span>
              </h5>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Pilih objek, lalu atur besar/kecil ukuran atau geser posisi kiri, kanan, atas, dan bawah.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Semua</span>
              </button>
            </div>
          </div>

          {!hasAnyAsset ? (
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-lg px-4 py-3 text-center text-[11px] text-slate-500">
              Upload atau tulis minimal satu TTD / Stempel di atas untuk mulai mengatur posisi dan ukurannya.
            </div>
          ) : (
            <>
              {/* Object Switch Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'headmasterSignature' as SignatureAssetKey, label: 'TTD Kepsek' },
                  { id: 'schoolStamp' as SignatureAssetKey, label: 'Stempel' },
                  { id: 'teacherSignature' as SignatureAssetKey, label: 'TTD Guru' },
                ].map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => setSelectedObj(obj.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                      selectedObj === obj.id
                        ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {obj.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Ukuran TTD / Stempel */}
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-800">Ukuran TTD / Stempel</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-extrabold text-xs tabular-nums">
                      {activePlacement.scale}%
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Kecil', val: 75 },
                      { label: 'Normal', val: 100 },
                      { label: 'Besar', val: 135 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => updateSelectedPlacement({ scale: preset.val }, true)}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                          activePlacement.scale === preset.val
                            ? 'bg-emerald-800 text-white border-emerald-800'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateSelectedPlacement({ scale: activePlacement.scale - 5 }, true)}
                      className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-slate-800 cursor-pointer"
                      title="Perkecil"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="range"
                      min={50}
                      max={180}
                      step={1}
                      value={activePlacement.scale}
                      onChange={(e) => updateSelectedPlacement({ scale: Number(e.target.value) })}
                      className="flex-1 accent-emerald-800 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => updateSelectedPlacement({ scale: activePlacement.scale + 5 }, true)}
                      className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-slate-800 cursor-pointer"
                      title="Perbesar"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Posisi (Geser) */}
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-800">Posisi (Geser)</span>
                    <button
                      type="button"
                      onClick={handleResetItem}
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Reset Item Ini
                    </button>
                  </div>

                  <div className="grid grid-cols-3 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateSelectedPlacement({ offsetX: activePlacement.offsetX - 4 }, true)}
                      className="inline-flex items-center justify-center gap-1 py-2 px-2 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-[11px] font-bold text-slate-800 cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Kiri</span>
                    </button>

                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => updateSelectedPlacement({ offsetY: activePlacement.offsetY - 4 }, true)}
                        className="inline-flex items-center justify-center gap-1 py-1 px-2 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-[11px] font-bold text-slate-800 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                        <span>Naik</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSelectedPlacement({ offsetX: 0, offsetY: 0 }, true)}
                        className="py-1 px-2 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-lg text-[11px] font-bold text-emerald-900 cursor-pointer"
                      >
                        Tengah
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSelectedPlacement({ offsetY: activePlacement.offsetY + 4 }, true)}
                        className="inline-flex items-center justify-center gap-1 py-1 px-2 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-[11px] font-bold text-slate-800 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                        <span>Turun</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateSelectedPlacement({ offsetX: activePlacement.offsetX + 4 }, true)}
                      className="inline-flex items-center justify-center gap-1 py-2 px-2 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg text-[11px] font-bold text-slate-800 cursor-pointer"
                    >
                      <span>Kanan</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Pratinjau Lembar Pengesahan (Kepsek, Stempel & Guru Mapel) */}
      {mergedPreviewInput && hasAnyAsset && (
        <div className="bg-white border border-emerald-200 rounded-2xl p-4 space-y-2 shadow-sm">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900">
            <Eye className="w-4 h-4 text-emerald-700" />
            <span>Pratinjau Lembar Pengesahan (Kepsek, Stempel &amp; Guru Mapel)</span>
          </span>
          <PengesahanSignaturesBlock input={mergedPreviewInput} />
        </div>
      )}

      {/* Terapkan Perubahan TTD & Stempel */}
      {onApplyAll && (
        <div className="bg-white border border-emerald-200/90 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-slate-900">
              Hubungkan Otomatis ke Seluruh Dokumen
            </p>
            <p className="text-[11px] text-slate-600">
              {appliedDone ? (
                <span className="text-emerald-700 font-semibold">
                  Tersimpan &amp; terhubung ke Modul Ajar, KKTP, Absensi Siswa, Kisi-Kisi &amp; Soal, PDF, dan Word.
                </span>
              ) : (
                'Terapkan TTD & Stempel agar otomatis tampil di Modul Ajar, KKTP, Absensi, Soal, PDF & Word.'
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={applyingAll || processingKey !== null}
            onClick={async () => {
              setApplyingAll(true);
              setAppliedDone(false);
              try {
                await onApplyAll();
                setAppliedDone(true);
                setTimeout(() => setAppliedDone(false), 5000);
              } finally {
                setApplyingAll(false);
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60 shrink-0"
          >
            {applyingAll ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Menerapkan...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Terapkan Perubahan</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Draw Signature Modal (Tulis) */}
      <SignatureDrawModal
        open={drawTarget !== null}
        title={drawTarget === 'headmasterSignature' ? 'TTD Kepala Sekolah' : 'TTD Guru Mapel'}
        onClose={() => setDrawTarget(null)}
        onSave={async (png) => {
          const target = drawTarget;
          setDrawTarget(null);
          if (target) await onSaveAsset(target, png);
        }}
      />

      {/* Stamp Clean Modal (Hapus Noda & Atur Kebersihan) */}
      <StampCleanModal
        open={stampCleanOpen}
        stampDataUrl={schoolStamp || ''}
        onClose={() => setStampCleanOpen(false)}
        onSave={async (cleaned) => {
          setStampCleanOpen(false);
          await onSaveAsset('schoolStamp', cleaned);
        }}
      />
    </div>
  );
};
