import React, { useEffect, useRef, useState } from 'react';
import { Loader2, RefreshCw, Sliders, Sparkles, X } from 'lucide-react';
import {
  FASE_KELAS_OPTIONS,
  MAPEL_BY_JENJANG,
  MODEL_PEMBELAJARAN_OPTIONS,
  PROFIL_PANCASILA_OPTIONS,
  PROFIL_RAHMATAN_OPTIONS,
  getDefaultTopicForSelection,
  getSuggestedAlokasi,
  getSuggestedAlurTujuanPembelajaran,
  getSuggestedCapaianPembelajaran,
  getSuggestedTopics,
  getSuggestedTujuanPembelajaran,
  isBahasaArabMapel,
  normalizeDimensiProfilLulusan,
  parseModuleLines,
  syncAtpListForPertemuan,
} from '../data/paiCurriculum';
import type {
  JenjangType,
  ModuleFormInput,
  PertemuanCount,
  SemesterType,
  SignaturePlacementMap,
} from '../types/module';
import { type SignatureAssetKey, SignatureUploadPanel } from './SignatureUploadPanel';

export interface AppliedCurriculumSnapshot {
  jenjang: JenjangType;
  mapel: string;
  kelas: string;
  semester: SemesterType;
  pertemuanCount: PertemuanCount;
  materiPokok: string;
  capaianPembelajaran: string;
  tujuanPembelajaran: string;
  alurTujuanPembelajaran: string;
}

interface SettingsModalProps {
  open: boolean;
  value: ModuleFormInput;
  appliedSnapshot: AppliedCurriculumSnapshot;
  generating: boolean;
  isNewModuleDraft?: boolean;
  onSaveSignatureAsset: (key: SignatureAssetKey, dataUrl: string) => Promise<void> | void;
  onSavePlacements: (next: SignaturePlacementMap, immediate?: boolean) => void;
  onApplySignatures: () => Promise<void> | void;
  onNotify?: (msg: string) => void;
  onClose: () => void;
  onApplyOnly: (draft: ModuleFormInput) => void;
  onApplyAndGenerateAI: (draft: ModuleFormInput) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  value,
  appliedSnapshot,
  generating,
  isNewModuleDraft = false,
  onSaveSignatureAsset,
  onSavePlacements,
  onApplySignatures,
  onNotify,
  onClose,
  onApplyOnly,
  onApplyAndGenerateAI,
}) => {
  const [draft, setDraft] = useState<ModuleFormInput>(value);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setDraft(value);
    }
    wasOpenRef.current = open;
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    setDraft((prev) => ({
      ...prev,
      teacherSignature: value.teacherSignature,
      headmasterSignature: value.headmasterSignature,
      schoolStamp: value.schoolStamp,
      signaturePlacements: value.signaturePlacements,
    }));
  }, [
    open,
    value.teacherSignature,
    value.headmasterSignature,
    value.schoolStamp,
    value.signaturePlacements,
  ]);

  if (!open) return null;

  const willRebuildContent =
    isNewModuleDraft ||
    draft.jenjang !== appliedSnapshot.jenjang ||
    draft.mapel !== appliedSnapshot.mapel ||
    draft.kelas !== appliedSnapshot.kelas ||
    draft.semester !== appliedSnapshot.semester ||
    draft.pertemuanCount !== appliedSnapshot.pertemuanCount ||
    draft.materiPokok.trim() !== appliedSnapshot.materiPokok.trim() ||
    draft.capaianPembelajaran.trim() !== appliedSnapshot.capaianPembelajaran.trim() ||
    draft.tujuanPembelajaran.trim() !== appliedSnapshot.tujuanPembelajaran.trim() ||
    (draft.alurTujuanPembelajaran || '').trim() !== appliedSnapshot.alurTujuanPembelajaran.trim();

  const mapelList = MAPEL_BY_JENJANG[draft.jenjang];
  const suggestedTopics = getSuggestedTopics(draft.mapel, draft.kelas, draft.semester);
  const isArabic = isBahasaArabMapel(draft.mapel);

  const buildTopicUpdates = (
    nextMapel: string,
    nextFase: 'Fase A' | 'Fase B' | 'Fase C',
    nextKelas: string,
    nextSemester: SemesterType,
    nextPertemuan: PertemuanCount,
    nextJenjang: JenjangType,
    nextTopic: string,
  ) => ({
    materiPokok: nextTopic,
    capaianPembelajaran: getSuggestedCapaianPembelajaran(nextMapel, nextFase, nextKelas, nextTopic),
    tujuanPembelajaran: getSuggestedTujuanPembelajaran(nextMapel, nextKelas, nextTopic, nextJenjang),
    alurTujuanPembelajaran: getSuggestedAlurTujuanPembelajaran(
      nextMapel,
      nextFase,
      nextKelas,
      nextSemester,
      nextPertemuan,
      nextTopic,
    ),
  });

  const isAutoSyncedField = (currentText: string | undefined, expectedAutoText: string, legacyPrefix?: string) => {
    const cur = (currentText || '').trim();
    if (!cur) return true;
    if (cur === expectedAutoText.trim()) return true;
    if (legacyPrefix && cur.startsWith(legacyPrefix)) return true;
    return false;
  };

  const getCurrentAutoSnapshots = () => {
    const autoCp = getSuggestedCapaianPembelajaran(
      draft.mapel,
      draft.fase,
      draft.kelas,
      draft.materiPokok,
    );
    const autoTp = getSuggestedTujuanPembelajaran(
      draft.mapel,
      draft.kelas,
      draft.materiPokok,
      draft.jenjang,
    );
    const autoAtp = getSuggestedAlurTujuanPembelajaran(
      draft.mapel,
      draft.fase,
      draft.kelas,
      draft.semester,
      draft.pertemuanCount,
      draft.materiPokok,
    );
    return { autoCp, autoTp, autoAtp };
  };

  const handleJenjangChange = (jenjang: JenjangType) => {
    const nextList = MAPEL_BY_JENJANG[jenjang];
    const nextMapel = nextList.includes(draft.mapel) ? draft.mapel : nextList[0];
    if (nextMapel !== draft.mapel) {
      const nextTopic = getDefaultTopicForSelection(nextMapel, draft.kelas, draft.semester);
      setDraft({
        ...draft,
        jenjang,
        mapel: nextMapel,
        ...buildTopicUpdates(
          nextMapel,
          draft.fase,
          draft.kelas,
          draft.semester,
          draft.pertemuanCount,
          jenjang,
          nextTopic,
        ),
      });
      return;
    }

    const { autoCp, autoTp, autoAtp } = getCurrentAutoSnapshots();
    const nextAuto = buildTopicUpdates(
      nextMapel,
      draft.fase,
      draft.kelas,
      draft.semester,
      draft.pertemuanCount,
      jenjang,
      draft.materiPokok,
    );
    setDraft({
      ...draft,
      jenjang,
      mapel: nextMapel,
      ...(isAutoSyncedField(draft.capaianPembelajaran, autoCp)
        ? { capaianPembelajaran: nextAuto.capaianPembelajaran }
        : {}),
      ...(isAutoSyncedField(
        draft.tujuanPembelajaran,
        autoTp,
        'Murid mampu menjelaskan arti lima Asmaulhusna',
      )
        ? { tujuanPembelajaran: nextAuto.tujuanPembelajaran }
        : {}),
      ...(isAutoSyncedField(draft.alurTujuanPembelajaran, autoAtp)
        ? { alurTujuanPembelajaran: nextAuto.alurTujuanPembelajaran }
        : {}),
    });
  };

  const handleMapelChange = (nextMapel: string) => {
    const nextTopic = getDefaultTopicForSelection(nextMapel, draft.kelas, draft.semester);
    setDraft({
      ...draft,
      mapel: nextMapel,
      ...buildTopicUpdates(
        nextMapel,
        draft.fase,
        draft.kelas,
        draft.semester,
        draft.pertemuanCount,
        draft.jenjang,
        nextTopic,
      ),
    });
  };

  const handleKelasChange = (kelas: string) => {
    const found = FASE_KELAS_OPTIONS.find((f) => f.kelasList.includes(kelas));
    const nextFase = found ? found.fase : draft.fase;
    const isUsingSuggested = !draft.materiPokok.trim() || suggestedTopics.includes(draft.materiPokok);
    const nextTopic = isUsingSuggested
      ? getDefaultTopicForSelection(draft.mapel, kelas, draft.semester)
      : draft.materiPokok;
    const { autoCp, autoTp, autoAtp } = getCurrentAutoSnapshots();
    const nextAuto = buildTopicUpdates(
      draft.mapel,
      nextFase,
      kelas,
      draft.semester,
      draft.pertemuanCount,
      draft.jenjang,
      nextTopic,
    );

    setDraft({
      ...draft,
      kelas,
      fase: nextFase,
      alokasiWaktu: getSuggestedAlokasi(draft.pertemuanCount, kelas),
      ...(isUsingSuggested
        ? nextAuto
        : {
            ...(isAutoSyncedField(draft.capaianPembelajaran, autoCp)
              ? { capaianPembelajaran: nextAuto.capaianPembelajaran }
              : {}),
            ...(isAutoSyncedField(
              draft.tujuanPembelajaran,
              autoTp,
              'Murid mampu menjelaskan arti lima Asmaulhusna',
            )
              ? { tujuanPembelajaran: nextAuto.tujuanPembelajaran }
              : {}),
            ...(isAutoSyncedField(draft.alurTujuanPembelajaran, autoAtp)
              ? { alurTujuanPembelajaran: nextAuto.alurTujuanPembelajaran }
              : {}),
          }),
    });
  };

  const handleSemesterChange = (semester: SemesterType) => {
    const isUsingSuggested = !draft.materiPokok.trim() || suggestedTopics.includes(draft.materiPokok);
    const nextTopic = isUsingSuggested
      ? getDefaultTopicForSelection(draft.mapel, draft.kelas, semester)
      : draft.materiPokok;
    const { autoCp, autoTp, autoAtp } = getCurrentAutoSnapshots();
    const nextAuto = buildTopicUpdates(
      draft.mapel,
      draft.fase,
      draft.kelas,
      semester,
      draft.pertemuanCount,
      draft.jenjang,
      nextTopic,
    );

    setDraft({
      ...draft,
      semester,
      ...(isUsingSuggested
        ? nextAuto
        : {
            ...(isAutoSyncedField(draft.capaianPembelajaran, autoCp)
              ? { capaianPembelajaran: nextAuto.capaianPembelajaran }
              : {}),
            ...(isAutoSyncedField(
              draft.tujuanPembelajaran,
              autoTp,
              'Murid mampu menjelaskan arti lima Asmaulhusna',
            )
              ? { tujuanPembelajaran: nextAuto.tujuanPembelajaran }
              : {}),
            ...(isAutoSyncedField(draft.alurTujuanPembelajaran, autoAtp)
              ? { alurTujuanPembelajaran: nextAuto.alurTujuanPembelajaran }
              : {}),
          }),
    });
  };

  const handleSelectTopic = (topic: string) => {
    setDraft({
      ...draft,
      ...buildTopicUpdates(
        draft.mapel,
        draft.fase,
        draft.kelas,
        draft.semester,
        draft.pertemuanCount,
        draft.jenjang,
        topic,
      ),
    });
  };

  const handleMateriPokokChange = (nextTopic: string) => {
    const { autoCp, autoTp, autoAtp } = getCurrentAutoSnapshots();
    const nextAuto = buildTopicUpdates(
      draft.mapel,
      draft.fase,
      draft.kelas,
      draft.semester,
      draft.pertemuanCount,
      draft.jenjang,
      nextTopic,
    );

    setDraft({
      ...draft,
      materiPokok: nextTopic,
      ...(isAutoSyncedField(
        draft.capaianPembelajaran,
        autoCp,
        'Murid memahami beberapa asmaulhusna',
      )
        ? { capaianPembelajaran: nextAuto.capaianPembelajaran }
        : {}),
      ...(isAutoSyncedField(
        draft.tujuanPembelajaran,
        autoTp,
        'Murid mampu menjelaskan arti lima Asmaulhusna',
      )
        ? { tujuanPembelajaran: nextAuto.tujuanPembelajaran }
        : {}),
      ...(isAutoSyncedField(draft.alurTujuanPembelajaran, autoAtp)
        ? { alurTujuanPembelajaran: nextAuto.alurTujuanPembelajaran }
        : {}),
    });
  };

  const handleSyncCpTpAtp = () => {
    setDraft({
      ...draft,
      ...buildTopicUpdates(
        draft.mapel,
        draft.fase,
        draft.kelas,
        draft.semester,
        draft.pertemuanCount,
        draft.jenjang,
        draft.materiPokok,
      ),
    });
    onNotify?.('CP, TP, dan ATP disinkronkan otomatis sesuai mapel, topik, kelas, dan pertemuan.');
  };

  const handlePertemuanChange = (pertemuanCount: PertemuanCount) => {
    const nextDraftInput: ModuleFormInput = {
      ...draft,
      pertemuanCount,
      alokasiWaktu: getSuggestedAlokasi(pertemuanCount, draft.kelas),
    };
    const currentLines = parseModuleLines(draft.alurTujuanPembelajaran, []);
    const syncedAtp = syncAtpListForPertemuan(currentLines, nextDraftInput);
    setDraft({
      ...nextDraftInput,
      alurTujuanPembelajaran: syncedAtp.join('\n'),
    });
  };

  const toggleItem = (field: 'profilPancasila' | 'profilRahmatan', item: string) => {
    const rawList = draft[field];
    const list =
      field === 'profilPancasila'
        ? Array.from(new Set(rawList.map((entry) => normalizeDimensiProfilLulusan(entry))))
        : rawList;
    const next = list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
    setDraft({ ...draft, [field]: next });
  };

  return (
    <div className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full p-6 sm:p-8 space-y-5 border border-slate-100 max-h-[92vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3 text-emerald-800">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center font-bold">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-title font-bold text-lg text-slate-900">
                {isNewModuleDraft
                  ? 'Buat Modul Ajar Baru (PAI, Rumpun Agama & Bahasa Arab SD/MI)'
                  : 'Pengaturan & Identitas Modul Ajar (PAI & Bahasa Arab SD/MI)'}
              </h3>
              <p className="text-xs text-slate-500">
                {willRebuildContent
                  ? 'Perubahan mapel, topik, kelas, semester, atau pertemuan otomatis memperbarui isi modul dan seluruh lampirannya.'
                  : 'Ubah identitas, jenjang SD/MI, Semester 1–2, pertemuan 1x–3x, materi pokok, serta TTD & Stempel Sekolah.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-2 transition rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {/* Jenjang, Semester, Pertemuan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Jenjang Sekolah</label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-white rounded-xl border border-slate-200">
                {(['SD', 'MI'] as JenjangType[]).map((j) => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => handleJenjangChange(j)}
                    className={`py-1.5 px-2 rounded-lg font-bold transition cursor-pointer ${
                      draft.jenjang === j
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {j}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Semester</label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-white rounded-xl border border-slate-200">
                {(['1', '2'] as SemesterType[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSemesterChange(s)}
                    className={`py-1.5 px-2 rounded-lg font-bold transition cursor-pointer ${
                      draft.semester === s
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Sem {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Pilihan Pertemuan</label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-white rounded-xl border border-slate-200">
                {([1, 2, 3] as PertemuanCount[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePertemuanChange(p)}
                    className={`py-1.5 px-1 rounded-lg font-bold transition cursor-pointer ${
                      draft.pertemuanCount === p
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {p}x Pert.
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Mata Pelajaran (PAI / Rumpun Agama &amp; Bahasa Arab MI)
              </label>
              <select
                value={draft.mapel}
                onChange={(e) => handleMapelChange(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium bg-white"
              >
                {mapelList.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              {draft.jenjang === 'SD' ? (
                <p className="mt-1 text-[11px] text-slate-500">
                  Pilih jenjang <span className="font-bold text-emerald-800">MI</span> di atas untuk mengakses mapel Bahasa Arab, Al-Qur&apos;an Hadis, Akidah Akhlak, Fikih, dan SKI.
                </p>
              ) : isArabic ? (
                <p className="mt-1 text-[11px] text-emerald-700 font-medium">
                  Kurikulum Bahasa Arab MI (KMA 183/347): fokus Istima’, Kalam, Qira’ah, Kitabah, Mufradat &amp; Tarkib.
                </p>
              ) : null}
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Kelas / Fase</label>
              <select
                value={draft.kelas}
                onChange={(e) => handleKelasChange(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium bg-white"
              >
                {FASE_KELAS_OPTIONS.map((grp) => (
                  <optgroup key={grp.fase} label={grp.fase}>
                    {grp.kelasList.map((k) => (
                      <option key={k} value={k}>
                        {k} ({grp.fase})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Tahun Pelajaran</label>
              <input
                type="text"
                value={draft.tahunPelajaran}
                onChange={(e) => setDraft({ ...draft, tahunPelajaran: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Alokasi Waktu</label>
              <input
                type="text"
                value={draft.alokasiWaktu}
                onChange={(e) => setDraft({ ...draft, alokasiWaktu: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Satuan Pendidikan ({draft.jenjang})
              </label>
              <input
                type="text"
                value={draft.schoolName}
                onChange={(e) => setDraft({ ...draft, schoolName: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Model Pembelajaran</label>
              <select
                value={draft.modelPembelajaran}
                onChange={(e) => setDraft({ ...draft, modelPembelajaran: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium bg-white"
              >
                {MODEL_PEMBELAJARAN_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Nama Guru Pengampu</label>
              <input
                type="text"
                value={draft.teacherName}
                onChange={(e) => setDraft({ ...draft, teacherName: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">NIP Guru Pengampu</label>
              <input
                type="text"
                value={draft.teacherNip}
                onChange={(e) => setDraft({ ...draft, teacherNip: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Nama Kepala {draft.jenjang === 'MI' ? 'Madrasah' : 'Sekolah'}
              </label>
              <input
                type="text"
                value={draft.headmasterName}
                onChange={(e) => setDraft({ ...draft, headmasterName: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                NIP Kepala {draft.jenjang === 'MI' ? 'Madrasah' : 'Sekolah'}
              </label>
              <input
                type="text"
                value={draft.headmasterNip}
                onChange={(e) => setDraft({ ...draft, headmasterNip: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
              />
            </div>
          </div>

          <SignatureUploadPanel
            headmasterSignature={draft.headmasterSignature}
            schoolStamp={draft.schoolStamp}
            teacherSignature={draft.teacherSignature}
            placements={draft.signaturePlacements}
            previewInput={draft}
            onSaveAsset={onSaveSignatureAsset}
            onSavePlacements={onSavePlacements}
            onApplyAll={onApplySignatures}
            onError={onNotify}
          />

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">Materi Pelajaran / Topik</label>
            <input
              type="text"
              value={draft.materiPokok}
              onChange={(e) => handleMateriPokokChange(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {suggestedTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => handleSelectTopic(topic)}
                  className={`text-left text-[11px] px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                    draft.materiPokok === topic
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-emerald-900 text-xs">
                Perangkat CP, TP &amp; ATP (Otomatis Mengikuti Mapel &amp; Materi)
              </span>
              <button
                type="button"
                onClick={handleSyncCpTpAtp}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold transition cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Sinkronkan CP, TP &amp; ATP</span>
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Capaian Pembelajaran (CP)</label>
              <textarea
                rows={2}
                value={draft.capaianPembelajaran}
                onChange={(e) => setDraft({ ...draft, capaianPembelajaran: e.target.value })}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Tujuan Pembelajaran (TP)</label>
              <p className="text-[11px] text-slate-500 mb-1.5">
                Satu poin Tujuan Pembelajaran per baris. Otomatis diperbarui saat mapel, kelas, atau materi diganti.
              </p>
              <textarea
                rows={4}
                value={draft.tujuanPembelajaran}
                onChange={(e) => setDraft({ ...draft, tujuanPembelajaran: e.target.value })}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none leading-relaxed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Alur Tujuan Pembelajaran (ATP)</label>
              <p className="text-[11px] text-slate-500 mb-1.5">
                Tahapan alur belajar berurutan (1 tahap per baris) sesuai mapel, materi, dan jumlah pertemuan ({draft.pertemuanCount}x).
              </p>
              <textarea
                rows={4}
                value={draft.alurTujuanPembelajaran || ''}
                onChange={(e) => setDraft({ ...draft, alurTujuanPembelajaran: e.target.value })}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none leading-relaxed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Dimensi Profil Lulusan</label>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {PROFIL_PANCASILA_OPTIONS.map((item) => (
                  <label key={item} className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.profilPancasila.some((entry) => normalizeDimensiProfilLulusan(entry) === item)}
                      onChange={() => toggleItem('profilPancasila', item)}
                      className="mt-0.5 accent-emerald-700"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Profil Rahmatan lil Alamin</label>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {PROFIL_RAHMATAN_OPTIONS.map((item) => (
                  <label key={item} className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.profilRahmatan.includes(item)}
                      onChange={() => toggleItem('profilRahmatan', item)}
                      className="mt-0.5 accent-emerald-700"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Kota & Tanggal Pengesahan</label>
              <input
                type="text"
                value={draft.kotaTanggal}
                onChange={(e) => setDraft({ ...draft, kotaTanggal: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Catatan Tambahan (Opsional)</label>
              <input
                type="text"
                value={draft.catatanTambahan}
                onChange={(e) => setDraft({ ...draft, catatanTambahan: e.target.value })}
                placeholder={
                  isArabic
                    ? 'Misal: Sertakan hiwar, mufradat berharakat, dan latihan tarkib'
                    : 'Misal: Sertakan doa harian / praktik wudu'
                }
                className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={generating || !draft.materiPokok.trim()}
            onClick={() => onApplyOnly(draft)}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-60"
          >
            {willRebuildContent
              ? 'Terapkan Perubahan ke Modul'
              : 'Terapkan Identitas Saja'}
          </button>
          <button
            type="button"
            disabled={generating || !draft.materiPokok.trim()}
            onClick={() => onApplyAndGenerateAI(draft)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl text-xs font-bold shadow-md transition disabled:opacity-60 cursor-pointer"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyusun Modul & 10 Lampiran...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Susun Otomatis Modul Ajar & 10 Lampiran</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
