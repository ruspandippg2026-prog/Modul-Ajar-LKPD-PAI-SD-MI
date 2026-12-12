import { GoogleGenAI, Type } from '@google/genai';
import {
  buildAutoKktpFromModule,
  buildSubjectAwareModuleTemplate,
  getPerMeetingAlokasi,
  getSubjectProfile,
  normalizeAlokasiDisplay,
  STANDARD_PENDAHULUAN_STEPS,
} from '../src/data/paiCurriculum.ts';
import type {
  BankSoalData,
  GeneratedModuleContent,
  KktpData,
  ModuleFormInput,
  PertemuanCount,
} from '../src/types/module.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientGeminiError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err || '');
  return /\b(503|429|502|504)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|try again|ETIMEDOUT|ECONNRESET|fetch failed/i.test(
    msg,
  );
}

function formatFriendlyGeminiError(err: unknown, defaultMsg: string): string {
  const msg = err instanceof Error ? err.message : String(err || '');
  if (/GEMINI_API_KEY|API_KEY_INVALID|API key not valid/i.test(msg)) {
    return 'Konfigurasi kunci API AI pada server belum valid.';
  }
  if (isTransientGeminiError(err)) {
    return 'Server AI sedang mengalami antrean tinggi sementara. Silakan tunggu beberapa detik lalu coba klik lagi.';
  }
  if (/Unexpected token|JSON/i.test(msg)) {
    return 'Format jawaban AI sedang tidak lengkap. Silakan coba klik ulang beberapa saat lagi.';
  }
  return msg && !msg.startsWith('{') ? msg : defaultMsg;
}

function parseJsonSafe<T>(rawText: string): T {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error('Format respons JSON AI tidak dapat dibaca.');
  }
}

async function generateContentWithRetryFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    config: {
      systemInstruction?: string;
      responseMimeType?: string;
      responseSchema?: unknown;
    };
  },
) {
  const modelSequence = [
    'gemini-4-hydrogen',
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash-lite',
  ];
  let lastError: unknown;

  for (let i = 0; i < modelSequence.length; i += 1) {
    const model = modelSequence[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config as Record<string, unknown>,
      });
      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error('Model AI tidak mengembalikan konten.');
      }
      return response;
    } catch (err) {
      lastError = err;
      const shouldRetry = isTransientGeminiError(err) || /tidak mengembalikan konten/i.test(String(err));
      if (!shouldRetry || i === modelSequence.length - 1) {
        break;
      }
      await sleep(350 + i * 350);
    }
  }

  throw lastError;
}

function sanitizePertemuanCount(raw: unknown): PertemuanCount {
  const num = Number(raw);
  if (num === 1 || num === 2 || num === 3) return num;
  return 2;
}

function nonEmptyStrings(arr: unknown, fallback: string[]): string[] {
  if (!Array.isArray(arr)) return fallback;
  const cleaned = arr
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim());
  return cleaned.length > 0 ? cleaned : fallback;
}

function nonEmptyText(val: unknown, fallback: string): string {
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : fallback;
}

function normalizePgKey(rawKey: unknown): 'A' | 'B' | 'C' | 'D' {
  const cleaned = typeof rawKey === 'string' ? rawKey.trim().toUpperCase() : '';
  const match = cleaned.match(/[ABCD]/);
  if (match && (match[0] === 'A' || match[0] === 'B' || match[0] === 'C' || match[0] === 'D')) {
    return match[0];
  }
  return 'A';
}

function normalizePgOptions(rawOptions: unknown, fallbackOptions: string[]): string[] {
  const letters = ['A', 'B', 'C', 'D'] as const;
  if (!Array.isArray(rawOptions) || rawOptions.length < 4) {
    return fallbackOptions;
  }
  return letters.map((letter, idx) => {
    const raw = typeof rawOptions[idx] === 'string' ? rawOptions[idx].trim() : '';
    const base = raw || fallbackOptions[idx] || `Pilihan ${letter}`;
    if (/^[A-Da-d][\.\)]\s+/.test(base)) {
      return `${letter}. ${base.replace(/^[A-Da-d][\.\)]\s+/, '').trim()}`;
    }
    return `${letter}. ${base}`;
  });
}

export function normalizeGeneratedModuleContent(
  raw: Partial<GeneratedModuleContent> | null | undefined,
  input: ModuleFormInput,
): GeneratedModuleContent {
  const meetingCount = sanitizePertemuanCount(input.pertemuanCount);
  const normalizedInput: ModuleFormInput = {
    ...input,
    pertemuanCount: meetingCount,
    alokasiWaktu: normalizeAlokasiDisplay(input.alokasiWaktu, meetingCount, input.kelas),
  };
  const fallback = buildSubjectAwareModuleTemplate(normalizedInput);
  const perMeetingAlokasi = getPerMeetingAlokasi(normalizedInput.kelas);
  const src = raw ?? {};

  const rawPertemuanList = Array.isArray(src.pengalamanBelajar?.pertemuanList)
    ? src.pengalamanBelajar.pertemuanList
    : [];
  const pertemuanList = Array.from({ length: meetingCount }, (_, idx) => {
    const fbP = fallback.pengalamanBelajar.pertemuanList[idx] ?? fallback.pengalamanBelajar.pertemuanList[0];
    const rP = rawPertemuanList[idx];
    const rawPerMeeting = typeof rP?.alokasiWaktu === 'string' ? rP.alokasiWaktu.trim() : '';
    const isLegacyPerMeeting =
      /^(3|4)\s*JP\s*[×x]\s*35\s*Menit\s*(?:\(\s*(?:105|140)\s*Menit\s*\)|=\s*(?:105|140)\s*Menit)$/i.test(
        rawPerMeeting,
      );
    return {
      pertemuanKe: idx + 1,
      judulPertemuan: nonEmptyText(rP?.judulPertemuan, fbP.judulPertemuan),
      alokasiWaktu: !rawPerMeeting || isLegacyPerMeeting ? fbP.alokasiWaktu || perMeetingAlokasi : rawPerMeeting,
      tujuanKhusus: nonEmptyText(rP?.tujuanKhusus, fbP.tujuanKhusus),
      pendahuluan: [...STANDARD_PENDAHULUAN_STEPS],
      memahami: nonEmptyStrings(rP?.memahami, fbP.memahami),
      mengaplikasikan: nonEmptyStrings(rP?.mengaplikasikan, fbP.mengaplikasikan),
      refleksiInti: nonEmptyStrings(rP?.refleksiInti, fbP.refleksiInti),
      penutup: nonEmptyStrings(rP?.penutup, fbP.penutup),
    };
  });

  const rawKisi = Array.isArray(src.lampiran4AsesmenSumatif?.kisiKisi)
    ? src.lampiran4AsesmenSumatif.kisiKisi
    : [];
  const kisiKisi =
    rawKisi.length > 0
      ? rawKisi.map((item, idx) => {
          const fb = fallback.lampiran4AsesmenSumatif.kisiKisi[idx % fallback.lampiran4AsesmenSumatif.kisiKisi.length];
          return {
            no: idx + 1,
            indikator: nonEmptyText(item?.indikator, fb.indikator),
            levelKognitif: nonEmptyText(item?.levelKognitif, fb.levelKognitif),
            bentukSoal: nonEmptyText(item?.bentukSoal, fb.bentukSoal),
          };
        })
      : fallback.lampiran4AsesmenSumatif.kisiKisi;

  const rawPg = Array.isArray(src.lampiran4AsesmenSumatif?.soalPilihanGanda)
    ? src.lampiran4AsesmenSumatif.soalPilihanGanda
    : [];
  const soalPilihanGanda =
    rawPg.length >= 3
      ? rawPg.map((q, idx) => {
          const fb =
            fallback.lampiran4AsesmenSumatif.soalPilihanGanda[
              idx % fallback.lampiran4AsesmenSumatif.soalPilihanGanda.length
            ];
          return {
            nomor: idx + 1,
            pertanyaan: nonEmptyText(q?.pertanyaan, fb.pertanyaan),
            pilihan: normalizePgOptions(q?.pilihan, fb.pilihan),
            kunciJawaban: normalizePgKey(q?.kunciJawaban),
          };
        })
      : fallback.lampiran4AsesmenSumatif.soalPilihanGanda;

  const rawUraian = Array.isArray(src.lampiran4AsesmenSumatif?.soalUraian)
    ? src.lampiran4AsesmenSumatif.soalUraian
    : [];
  const soalUraian =
    rawUraian.length >= 2
      ? rawUraian.map((u, idx) => {
          const fb =
            fallback.lampiran4AsesmenSumatif.soalUraian[
              idx % fallback.lampiran4AsesmenSumatif.soalUraian.length
            ];
          return {
            nomor: idx + 1,
            pertanyaan: nonEmptyText(u?.pertanyaan, fb.pertanyaan),
            pedomanJawaban: nonEmptyText(u?.pedomanJawaban, fb.pedomanJawaban),
            skorMaks: Number(u?.skorMaks) > 0 ? Number(u.skorMaks) : fb.skorMaks,
          };
        })
      : fallback.lampiran4AsesmenSumatif.soalUraian;

  const rawTugas = Array.isArray(src.lampiran8Lkpd?.tugasPerPertemuan)
    ? src.lampiran8Lkpd.tugasPerPertemuan
    : [];
  const tugasPerPertemuan = Array.from({ length: meetingCount }, (_, idx) => {
    const fbT = fallback.lampiran8Lkpd.tugasPerPertemuan[idx] ?? fallback.lampiran8Lkpd.tugasPerPertemuan[0];
    const rT = rawTugas[idx];
    return {
      nomor: idx + 1,
      judulAktivitas: nonEmptyText(rT?.judulAktivitas, fbT.judulAktivitas),
      instruksi: nonEmptyText(rT?.instruksi, fbT.instruksi),
      daftarSoal: nonEmptyStrings(rT?.daftarSoal, fbT.daftarSoal),
      catatanJawaban: nonEmptyText(rT?.catatanJawaban, fbT.catatanJawaban),
    };
  });

  const rawAspek = Array.isArray(src.lampiran2PenilaianSikap?.aspekSikap)
    ? src.lampiran2PenilaianSikap.aspekSikap
    : [];
  const aspekSikap =
    rawAspek.length >= 2
      ? rawAspek.map((row, idx) => {
          const fb = fallback.lampiran2PenilaianSikap.aspekSikap[idx % fallback.lampiran2PenilaianSikap.aspekSikap.length];
          return {
            aspek: nonEmptyText(row?.aspek, fb.aspek),
            indikator: nonEmptyText(row?.indikator, fb.indikator),
            skor4: nonEmptyText(row?.skor4, fb.skor4),
            skor3: nonEmptyText(row?.skor3, fb.skor3),
            skor2: nonEmptyText(row?.skor2, fb.skor2),
            skor1: nonEmptyText(row?.skor1, fb.skor1),
          };
        })
      : fallback.lampiran2PenilaianSikap.aspekSikap;

  const rawRubrik = Array.isArray(src.lampiran3AsesmenFormatif?.rubrikPraktik)
    ? src.lampiran3AsesmenFormatif.rubrikPraktik
    : [];
  const rubrikPraktik =
    rawRubrik.length >= 2
      ? rawRubrik.map((row, idx) => {
          const fb =
            fallback.lampiran3AsesmenFormatif.rubrikPraktik[
              idx % fallback.lampiran3AsesmenFormatif.rubrikPraktik.length
            ];
          return {
            kriteria: nonEmptyText(row?.kriteria, fb.kriteria),
            sangatBaik: nonEmptyText(row?.sangatBaik, fb.sangatBaik),
            baik: nonEmptyText(row?.baik, fb.baik),
            cukup: nonEmptyText(row?.cukup, fb.cukup),
            perluBimbingan: nonEmptyText(row?.perluBimbingan, fb.perluBimbingan),
          };
        })
      : fallback.lampiran3AsesmenFormatif.rubrikPraktik;

  const rawMedia = Array.isArray(src.lampiran7MediaDigital?.daftarMedia)
    ? src.lampiran7MediaDigital.daftarMedia
    : [];
  const daftarMedia =
    rawMedia.length >= 2
      ? rawMedia.map((m, idx) => {
          const fb =
            fallback.lampiran7MediaDigital.daftarMedia[
              idx % fallback.lampiran7MediaDigital.daftarMedia.length
            ];
          return {
            namaMedia: nonEmptyText(m?.namaMedia, fb.namaMedia),
            jenis: nonEmptyText(m?.jenis, fb.jenis),
            kegunaanDalamKelas: nonEmptyText(m?.kegunaanDalamKelas, fb.kegunaanDalamKelas),
            tautanAtauSumber: nonEmptyText(m?.tautanAtauSumber, fb.tautanAtauSumber),
          };
        })
      : fallback.lampiran7MediaDigital.daftarMedia;

  const rawGlosarium = Array.isArray(src.lampiran10GlosariumPustaka?.glosarium)
    ? src.lampiran10GlosariumPustaka.glosarium.filter(
        (g) => typeof g?.istilah === 'string' && g.istilah.trim() && typeof g?.penjelasan === 'string' && g.penjelasan.trim(),
      )
    : [];

  const normalized: GeneratedModuleContent = {
    desainPembelajaran: {
      tujuanPembelajaran: nonEmptyStrings(
        src.desainPembelajaran?.tujuanPembelajaran,
        fallback.desainPembelajaran.tujuanPembelajaran,
      ),
      alurTujuanPembelajaran: nonEmptyStrings(
        src.desainPembelajaran?.alurTujuanPembelajaran,
        fallback.desainPembelajaran.alurTujuanPembelajaran || [],
      ),
      pemahamanBermakna: nonEmptyText(
        src.desainPembelajaran?.pemahamanBermakna,
        fallback.desainPembelajaran.pemahamanBermakna,
      ),
      pertanyaanPemantik: nonEmptyStrings(
        src.desainPembelajaran?.pertanyaanPemantik,
        fallback.desainPembelajaran.pertanyaanPemantik,
      ),
      kemitraanPembelajaran: nonEmptyText(
        src.desainPembelajaran?.kemitraanPembelajaran,
        fallback.desainPembelajaran.kemitraanPembelajaran,
      ),
      lingkunganPembelajaran: nonEmptyText(
        src.desainPembelajaran?.lingkunganPembelajaran,
        fallback.desainPembelajaran.lingkunganPembelajaran,
      ),
      pemanfaatanDigital: nonEmptyText(
        src.desainPembelajaran?.pemanfaatanDigital,
        fallback.desainPembelajaran.pemanfaatanDigital,
      ),
    },
    pengalamanBelajar: {
      pertemuanList,
    },
    asesmenRingkasan: {
      diagnostik: nonEmptyText(src.asesmenRingkasan?.diagnostik, fallback.asesmenRingkasan.diagnostik),
      formatif: nonEmptyText(src.asesmenRingkasan?.formatif, fallback.asesmenRingkasan.formatif),
      sumatif: nonEmptyText(src.asesmenRingkasan?.sumatif, fallback.asesmenRingkasan.sumatif),
    },
    lampiran1Diagnostik: {
      pengantar: nonEmptyText(src.lampiran1Diagnostik?.pengantar, fallback.lampiran1Diagnostik.pengantar),
      instrumenNonKognitif: nonEmptyStrings(
        src.lampiran1Diagnostik?.instrumenNonKognitif,
        fallback.lampiran1Diagnostik.instrumenNonKognitif,
      ),
      instrumenKognitif: nonEmptyStrings(
        src.lampiran1Diagnostik?.instrumenKognitif,
        fallback.lampiran1Diagnostik.instrumenKognitif,
      ),
      tindakLanjutPemetaan: nonEmptyText(
        src.lampiran1Diagnostik?.tindakLanjutPemetaan,
        fallback.lampiran1Diagnostik.tindakLanjutPemetaan,
      ),
    },
    lampiran2PenilaianSikap: {
      pengantar: nonEmptyText(src.lampiran2PenilaianSikap?.pengantar, fallback.lampiran2PenilaianSikap.pengantar),
      aspekSikap,
      jurnalObservasiKeterangan: nonEmptyText(
        src.lampiran2PenilaianSikap?.jurnalObservasiKeterangan,
        fallback.lampiran2PenilaianSikap.jurnalObservasiKeterangan,
      ),
    },
    lampiran3AsesmenFormatif: {
      pengantar: nonEmptyText(src.lampiran3AsesmenFormatif?.pengantar, fallback.lampiran3AsesmenFormatif.pengantar),
      rubrikPraktik,
      panduanPenilaianHarian: nonEmptyText(
        src.lampiran3AsesmenFormatif?.panduanPenilaianHarian,
        fallback.lampiran3AsesmenFormatif.panduanPenilaianHarian,
      ),
    },
    lampiran4AsesmenSumatif: {
      pengantar: nonEmptyText(src.lampiran4AsesmenSumatif?.pengantar, fallback.lampiran4AsesmenSumatif.pengantar),
      kisiKisi,
      soalPilihanGanda,
      soalUraian,
      rumusNilaiAkhir: nonEmptyText(
        src.lampiran4AsesmenSumatif?.rumusNilaiAkhir,
        fallback.lampiran4AsesmenSumatif.rumusNilaiAkhir,
      ),
    },
    lampiran5Refleksi: {
      pengantar: nonEmptyText(src.lampiran5Refleksi?.pengantar, fallback.lampiran5Refleksi.pengantar),
      refleksiPesertaDidik: nonEmptyStrings(
        src.lampiran5Refleksi?.refleksiPesertaDidik,
        fallback.lampiran5Refleksi.refleksiPesertaDidik,
      ),
      refleksiPendidik: nonEmptyStrings(
        src.lampiran5Refleksi?.refleksiPendidik,
        fallback.lampiran5Refleksi.refleksiPendidik,
      ),
      lembarUmpanBalikTeman: nonEmptyStrings(
        src.lampiran5Refleksi?.lembarUmpanBalikTeman,
        fallback.lampiran5Refleksi.lembarUmpanBalikTeman,
      ),
    },
    lampiran6MateriLengkap: {
      judulMateri: nonEmptyText(
        src.lampiran6MateriLengkap?.judulMateri,
        fallback.lampiran6MateriLengkap.judulMateri,
      ),
      dalilNaqli: {
        sumber: nonEmptyText(
          src.lampiran6MateriLengkap?.dalilNaqli?.sumber,
          fallback.lampiran6MateriLengkap.dalilNaqli.sumber,
        ),
        teksArab: nonEmptyText(
          src.lampiran6MateriLengkap?.dalilNaqli?.teksArab,
          fallback.lampiran6MateriLengkap.dalilNaqli.teksArab,
        ),
        transliterasi: nonEmptyText(
          src.lampiran6MateriLengkap?.dalilNaqli?.transliterasi,
          fallback.lampiran6MateriLengkap.dalilNaqli.transliterasi,
        ),
        terjemahan: nonEmptyText(
          src.lampiran6MateriLengkap?.dalilNaqli?.terjemahan,
          fallback.lampiran6MateriLengkap.dalilNaqli.terjemahan,
        ),
      },
      uraianMendalam: nonEmptyStrings(
        src.lampiran6MateriLengkap?.uraianMendalam,
        fallback.lampiran6MateriLengkap.uraianMendalam,
      ),
      tajwidAtauKonsepKunci: nonEmptyStrings(
        src.lampiran6MateriLengkap?.tajwidAtauKonsepKunci,
        fallback.lampiran6MateriLengkap.tajwidAtauKonsepKunci,
      ),
      implementasiKehidupan: nonEmptyStrings(
        src.lampiran6MateriLengkap?.implementasiKehidupan,
        fallback.lampiran6MateriLengkap.implementasiKehidupan,
      ),
    },
    lampiran7MediaDigital: {
      pengantar: nonEmptyText(src.lampiran7MediaDigital?.pengantar, fallback.lampiran7MediaDigital.pengantar),
      daftarMedia,
      panduanPemanfaatanAman: nonEmptyText(
        src.lampiran7MediaDigital?.panduanPemanfaatanAman,
        fallback.lampiran7MediaDigital.panduanPemanfaatanAman,
      ),
    },
    lampiran8Lkpd: {
      judulLkpd: nonEmptyText(src.lampiran8Lkpd?.judulLkpd, fallback.lampiran8Lkpd.judulLkpd),
      pengantar: nonEmptyText(src.lampiran8Lkpd?.pengantar, fallback.lampiran8Lkpd.pengantar),
      petunjukBelajar: nonEmptyStrings(
        src.lampiran8Lkpd?.petunjukBelajar,
        fallback.lampiran8Lkpd.petunjukBelajar,
      ),
      tugasPerPertemuan,
      rubrikPenilaianLkpd: nonEmptyText(
        src.lampiran8Lkpd?.rubrikPenilaianLkpd,
        fallback.lampiran8Lkpd.rubrikPenilaianLkpd,
      ),
    },
    lampiran9PengayaanRemedial: {
      pengantar: nonEmptyText(
        src.lampiran9PengayaanRemedial?.pengantar,
        fallback.lampiran9PengayaanRemedial.pengantar,
      ),
      programPengayaan: {
        sasaran: nonEmptyText(
          src.lampiran9PengayaanRemedial?.programPengayaan?.sasaran,
          fallback.lampiran9PengayaanRemedial.programPengayaan.sasaran,
        ),
        tujuan: nonEmptyText(
          src.lampiran9PengayaanRemedial?.programPengayaan?.tujuan,
          fallback.lampiran9PengayaanRemedial.programPengayaan.tujuan,
        ),
        kegiatan: nonEmptyStrings(
          src.lampiran9PengayaanRemedial?.programPengayaan?.kegiatan,
          fallback.lampiran9PengayaanRemedial.programPengayaan.kegiatan,
        ),
        pelaksanaan: nonEmptyText(
          src.lampiran9PengayaanRemedial?.programPengayaan?.pelaksanaan,
          fallback.lampiran9PengayaanRemedial.programPengayaan.pelaksanaan,
        ),
      },
      programRemedial: {
        sasaran: nonEmptyText(
          src.lampiran9PengayaanRemedial?.programRemedial?.sasaran,
          fallback.lampiran9PengayaanRemedial.programRemedial.sasaran,
        ),
        tujuan: nonEmptyText(
          src.lampiran9PengayaanRemedial?.programRemedial?.tujuan,
          fallback.lampiran9PengayaanRemedial.programRemedial.tujuan,
        ),
        kegiatan: nonEmptyStrings(
          src.lampiran9PengayaanRemedial?.programRemedial?.kegiatan,
          fallback.lampiran9PengayaanRemedial.programRemedial.kegiatan,
        ),
        pelaksanaan: nonEmptyText(
          src.lampiran9PengayaanRemedial?.programRemedial?.pelaksanaan,
          fallback.lampiran9PengayaanRemedial.programRemedial.pelaksanaan,
        ),
      },
      kolomRekap:
        Array.isArray(src.lampiran9PengayaanRemedial?.kolomRekap) &&
        src.lampiran9PengayaanRemedial.kolomRekap.filter((c) => typeof c === 'string' && c.trim()).length >= 6
          ? src.lampiran9PengayaanRemedial.kolomRekap.map((c) => c.trim())
          : fallback.lampiran9PengayaanRemedial.kolomRekap,
    },
    lampiran10GlosariumPustaka: {
      glosarium: rawGlosarium.length >= 4 ? rawGlosarium : fallback.lampiran10GlosariumPustaka.glosarium,
      daftarPustaka: nonEmptyStrings(
        src.lampiran10GlosariumPustaka?.daftarPustaka,
        fallback.lampiran10GlosariumPustaka.daftarPustaka,
      ),
      catatanPengesahan: nonEmptyText(
        src.lampiran10GlosariumPustaka?.catatanPengesahan,
        fallback.lampiran10GlosariumPustaka.catatanPengesahan,
      ),
    },
  };

  return {
    ...normalized,
    kktp: buildAutoKktpFromModule(normalizedInput, normalized),
  };
}

const moduleResponseSchema = {
  type: Type.OBJECT,
  properties: {
    desainPembelajaran: {
      type: Type.OBJECT,
      properties: {
        tujuanPembelajaran: { type: Type.ARRAY, items: { type: Type.STRING } },
        alurTujuanPembelajaran: { type: Type.ARRAY, items: { type: Type.STRING } },
        pemahamanBermakna: { type: Type.STRING },
        pertanyaanPemantik: { type: Type.ARRAY, items: { type: Type.STRING } },
        kemitraanPembelajaran: { type: Type.STRING },
        lingkunganPembelajaran: { type: Type.STRING },
        pemanfaatanDigital: { type: Type.STRING },
      },
      required: [
        'tujuanPembelajaran',
        'alurTujuanPembelajaran',
        'pemahamanBermakna',
        'pertanyaanPemantik',
        'kemitraanPembelajaran',
        'lingkunganPembelajaran',
        'pemanfaatanDigital',
      ],
    },
    pengalamanBelajar: {
      type: Type.OBJECT,
      properties: {
        pertemuanList: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              pertemuanKe: { type: Type.INTEGER },
              judulPertemuan: { type: Type.STRING },
              alokasiWaktu: { type: Type.STRING },
              tujuanKhusus: { type: Type.STRING },
              pendahuluan: { type: Type.ARRAY, items: { type: Type.STRING } },
              memahami: { type: Type.ARRAY, items: { type: Type.STRING } },
              mengaplikasikan: { type: Type.ARRAY, items: { type: Type.STRING } },
              refleksiInti: { type: Type.ARRAY, items: { type: Type.STRING } },
              penutup: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'pertemuanKe',
              'judulPertemuan',
              'alokasiWaktu',
              'tujuanKhusus',
              'pendahuluan',
              'memahami',
              'mengaplikasikan',
              'refleksiInti',
              'penutup',
            ],
          },
        },
      },
      required: ['pertemuanList'],
    },
    asesmenRingkasan: {
      type: Type.OBJECT,
      properties: {
        diagnostik: { type: Type.STRING },
        formatif: { type: Type.STRING },
        sumatif: { type: Type.STRING },
      },
      required: ['diagnostik', 'formatif', 'sumatif'],
    },
    lampiran1Diagnostik: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        instrumenNonKognitif: { type: Type.ARRAY, items: { type: Type.STRING } },
        instrumenKognitif: { type: Type.ARRAY, items: { type: Type.STRING } },
        tindakLanjutPemetaan: { type: Type.STRING },
      },
      required: ['pengantar', 'instrumenNonKognitif', 'instrumenKognitif', 'tindakLanjutPemetaan'],
    },
    lampiran2PenilaianSikap: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        aspekSikap: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              aspek: { type: Type.STRING },
              indikator: { type: Type.STRING },
              skor4: { type: Type.STRING },
              skor3: { type: Type.STRING },
              skor2: { type: Type.STRING },
              skor1: { type: Type.STRING },
            },
            required: ['aspek', 'indikator', 'skor4', 'skor3', 'skor2', 'skor1'],
          },
        },
        jurnalObservasiKeterangan: { type: Type.STRING },
      },
      required: ['pengantar', 'aspekSikap', 'jurnalObservasiKeterangan'],
    },
    lampiran3AsesmenFormatif: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        rubrikPraktik: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              kriteria: { type: Type.STRING },
              sangatBaik: { type: Type.STRING },
              baik: { type: Type.STRING },
              cukup: { type: Type.STRING },
              perluBimbingan: { type: Type.STRING },
            },
            required: ['kriteria', 'sangatBaik', 'baik', 'cukup', 'perluBimbingan'],
          },
        },
        panduanPenilaianHarian: { type: Type.STRING },
      },
      required: ['pengantar', 'rubrikPraktik', 'panduanPenilaianHarian'],
    },
    lampiran4AsesmenSumatif: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        kisiKisi: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              no: { type: Type.INTEGER },
              indikator: { type: Type.STRING },
              levelKognitif: { type: Type.STRING },
              bentukSoal: { type: Type.STRING },
            },
            required: ['no', 'indikator', 'levelKognitif', 'bentukSoal'],
          },
        },
        soalPilihanGanda: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nomor: { type: Type.INTEGER },
              pertanyaan: { type: Type.STRING },
              pilihan: { type: Type.ARRAY, items: { type: Type.STRING } },
              kunciJawaban: { type: Type.STRING },
            },
            required: ['nomor', 'pertanyaan', 'pilihan', 'kunciJawaban'],
          },
        },
        soalUraian: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nomor: { type: Type.INTEGER },
              pertanyaan: { type: Type.STRING },
              pedomanJawaban: { type: Type.STRING },
              skorMaks: { type: Type.INTEGER },
            },
            required: ['nomor', 'pertanyaan', 'pedomanJawaban', 'skorMaks'],
          },
        },
        rumusNilaiAkhir: { type: Type.STRING },
      },
      required: ['pengantar', 'kisiKisi', 'soalPilihanGanda', 'soalUraian', 'rumusNilaiAkhir'],
    },
    lampiran5Refleksi: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        refleksiPesertaDidik: { type: Type.ARRAY, items: { type: Type.STRING } },
        refleksiPendidik: { type: Type.ARRAY, items: { type: Type.STRING } },
        lembarUmpanBalikTeman: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['pengantar', 'refleksiPesertaDidik', 'refleksiPendidik', 'lembarUmpanBalikTeman'],
    },
    lampiran6MateriLengkap: {
      type: Type.OBJECT,
      properties: {
        judulMateri: { type: Type.STRING },
        dalilNaqli: {
          type: Type.OBJECT,
          properties: {
            sumber: { type: Type.STRING },
            teksArab: { type: Type.STRING },
            transliterasi: { type: Type.STRING },
            terjemahan: { type: Type.STRING },
          },
          required: ['sumber', 'teksArab', 'transliterasi', 'terjemahan'],
        },
        uraianMendalam: { type: Type.ARRAY, items: { type: Type.STRING } },
        tajwidAtauKonsepKunci: { type: Type.ARRAY, items: { type: Type.STRING } },
        implementasiKehidupan: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        'judulMateri',
        'dalilNaqli',
        'uraianMendalam',
        'tajwidAtauKonsepKunci',
        'implementasiKehidupan',
      ],
    },
    lampiran7MediaDigital: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        daftarMedia: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              namaMedia: { type: Type.STRING },
              jenis: { type: Type.STRING },
              kegunaanDalamKelas: { type: Type.STRING },
              tautanAtauSumber: { type: Type.STRING },
            },
            required: ['namaMedia', 'jenis', 'kegunaanDalamKelas', 'tautanAtauSumber'],
          },
        },
        panduanPemanfaatanAman: { type: Type.STRING },
      },
      required: ['pengantar', 'daftarMedia', 'panduanPemanfaatanAman'],
    },
    lampiran8Lkpd: {
      type: Type.OBJECT,
      properties: {
        judulLkpd: { type: Type.STRING },
        pengantar: { type: Type.STRING },
        petunjukBelajar: { type: Type.ARRAY, items: { type: Type.STRING } },
        tugasPerPertemuan: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nomor: { type: Type.INTEGER },
              judulAktivitas: { type: Type.STRING },
              instruksi: { type: Type.STRING },
              daftarSoal: { type: Type.ARRAY, items: { type: Type.STRING } },
              catatanJawaban: { type: Type.STRING },
            },
            required: ['nomor', 'judulAktivitas', 'instruksi', 'daftarSoal', 'catatanJawaban'],
          },
        },
        rubrikPenilaianLkpd: { type: Type.STRING },
      },
      required: ['judulLkpd', 'pengantar', 'petunjukBelajar', 'tugasPerPertemuan', 'rubrikPenilaianLkpd'],
    },
    lampiran9PengayaanRemedial: {
      type: Type.OBJECT,
      properties: {
        pengantar: { type: Type.STRING },
        programPengayaan: {
          type: Type.OBJECT,
          properties: {
            sasaran: { type: Type.STRING },
            tujuan: { type: Type.STRING },
            kegiatan: { type: Type.ARRAY, items: { type: Type.STRING } },
            pelaksanaan: { type: Type.STRING },
          },
          required: ['sasaran', 'tujuan', 'kegiatan', 'pelaksanaan'],
        },
        programRemedial: {
          type: Type.OBJECT,
          properties: {
            sasaran: { type: Type.STRING },
            tujuan: { type: Type.STRING },
            kegiatan: { type: Type.ARRAY, items: { type: Type.STRING } },
            pelaksanaan: { type: Type.STRING },
          },
          required: ['sasaran', 'tujuan', 'kegiatan', 'pelaksanaan'],
        },
        kolomRekap: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['pengantar', 'programPengayaan', 'programRemedial', 'kolomRekap'],
    },
    lampiran10GlosariumPustaka: {
      type: Type.OBJECT,
      properties: {
        glosarium: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              istilah: { type: Type.STRING },
              penjelasan: { type: Type.STRING },
            },
            required: ['istilah', 'penjelasan'],
          },
        },
        daftarPustaka: { type: Type.ARRAY, items: { type: Type.STRING } },
        catatanPengesahan: { type: Type.STRING },
      },
      required: ['glosarium', 'daftarPustaka', 'catatanPengesahan'],
    },
  },
  required: [
    'desainPembelajaran',
    'pengalamanBelajar',
    'asesmenRingkasan',
    'lampiran1Diagnostik',
    'lampiran2PenilaianSikap',
    'lampiran3AsesmenFormatif',
    'lampiran4AsesmenSumatif',
    'lampiran5Refleksi',
    'lampiran6MateriLengkap',
    'lampiran7MediaDigital',
    'lampiran8Lkpd',
    'lampiran9PengayaanRemedial',
    'lampiran10GlosariumPustaka',
  ],
};

function getSubjectPromptSpec(input: ModuleFormInput) {
  const profile = getSubjectProfile(input.mapel);
  if (profile.key === 'bahasa-arab') {
    return null;
  }
  switch (profile.key) {
    case 'fikih':
      return {
        roleDesc: 'pakar kurikulum Fikih Madrasah Ibtidaiyah (MI) Kemenag RI (KMA 183/2019 & KMA 347/2022)',
        lampiran3Spec:
          'Lampiran 3 (Asesmen Formatif & Praktik Ibadah Fikih): Pengantar 2–3 kalimat lengkap, 4 kriteria rubrik praktik ibadah (Ketepatan Rukun & Syarat Sah, Kelancaran Bacaan Niat/Doa, Kedisiplinan Tata Urutan Praktik, Adab & Kekhusyukan Ibadah) beserta 4 level skor rinci, dan panduan penilaian harian disertai rumus & konversi predikat.',
        lampiran6Spec:
          'Lampiran 6 (Materi Pembelajaran Lengkap Fikih): 1 Dalil Al-Qur’an / Hadis shahih tentang hukum fikih (teks Arab berharakat lengkap, transliterasi, terjemahan Kemenag), 4 paragraf panjang uraianMendalam tentang pengertian, ketentuan hukum fikih, tata cara praktik, serta hikmah ibadah, 5 poin tajwidAtauKonsepKunci berisi Rukun, Syarat Sah, Sunnah, dan Kaidah Fikih praktis, dan 6 poin implementasiKehidupan pembiasaan ibadah sehari-hari.',
        glosariumHint: 'istilah penting Fikih (seperti Rukun, Syarat Sah, Sunnah, Makruh, Hadas, Najis, Thaharah) & Kurikulum Merdeka',
        extraHint: 'Sertakan tata cara praktik ibadah yang runtut, bacaan niat/doa berharakat, serta rukun & syarat sahnya secara jelas untuk murid MI.',
      };
    case 'ski':
      return {
        roleDesc: 'pakar kurikulum Sejarah Kebudayaan Islam (SKI) Madrasah Ibtidaiyah (MI) Kemenag RI (KMA 183/2019 & KMA 347/2022)',
        lampiran3Spec:
          'Lampiran 3 (Asesmen Formatif & Presentasi Sejarah Islam): Pengantar 2–3 kalimat lengkap, 4 kriteria rubrik unjuk kerja SKI (Ketepatan Kronologi Peristiwa, Kemampuan Menceritakan Ulang & Peta Konsep, Pengambilan Ibrah/Hikmah Sejarah, Kualitas Karya/LKPD Kelompok) beserta 4 level skor rinci, dan panduan penilaian harian disertai rumus & konversi predikat.',
        lampiran6Spec:
          'Lampiran 6 (Materi Pembelajaran Lengkap SKI): 1 Dalil / Riwayat sejarah Islam shahih yang relevan dengan tokoh/peristiwa (teks Arab berharakat lengkap, transliterasi, terjemahan), 4 paragraf panjang uraianMendalam tentang latar belakang, alur peristiwa, perjuangan tokoh Islam, dan teladan akhlaknya, 5 poin tajwidAtauKonsepKunci berisi Kronologi Peristiwa & Konsep Kunci Sejarah, dan 6 poin implementasiKehidupan meneladani sikap tokoh dalam kehidupan murid.',
        glosariumHint: 'istilah penting SKI (seperti Hijrah, Ibrah, Dakwah Sirriyah/Jahriyah, Piagam Madinah, Khulafaurasyidin) & Kurikulum Merdeka',
        extraHint: 'Sertakan urutan kronologi peristiwa sejarah secara runtut, tokoh penting, latar waktu/tempat, serta ibrah (pelajaran berharga) bagi murid MI.',
      };
    case 'akidah-akhlak':
      return {
        roleDesc: 'pakar kurikulum Akidah Akhlak Madrasah Ibtidaiyah (MI) Kemenag RI (KMA 183/2019 & KMA 347/2022)',
        lampiran3Spec:
          'Lampiran 3 (Asesmen Formatif & Penghayatan Akidah-Akhlak): Pengantar 2–3 kalimat lengkap, 4 kriteria rubrik penghayatan & pelafalan (Ketepatan Pelafalan Kalimat Tayyibah/Asmaulhusna/Dalil, Pemahaman Makna & Bukti Akidah, Pembiasaan Akhlak Mulia dalam Simulasi, Kualitas Karya/LKPD) beserta 4 level skor rinci, dan panduan penilaian harian disertai rumus & konversi predikat.',
        lampiran6Spec:
          'Lampiran 6 (Materi Pembelajaran Lengkap Akidah Akhlak): 1 Dalil Naqli akidah/akhlak (teks Arab berharakat lengkap, transliterasi, terjemahan Kemenag), 4 paragraf panjang uraianMendalam tentang pengertian, landasan akidah, penghayatan iman, dan adab Islami, 5 poin tajwidAtauKonsepKunci berisi Konsep Kunci Akidah & Kaidah Pelafalan Lafaz/Kalimat Tayyibah, dan 6 poin implementasiKehidupan pembiasaan akhlakul karimah sehari-hari.',
        glosariumHint: 'istilah penting Akidah Akhlak (seperti Tauhid, Kalimat Tayyibah, Akhlakul Karimah, Asmaulhusna, Ta’addub) & Kurikulum Merdeka',
        extraHint: 'Tekankan penghayatan sifat mulia Allah/Rasul, hafalan kalimat tayyibah atau dalil akhlak, serta pembiasaan akhlak terpuji di kelas dan rumah.',
      };
    case 'quran-hadis':
      return {
        roleDesc: 'pakar kurikulum Al-Qur’an Hadis Madrasah Ibtidaiyah (MI) Kemenag RI (KMA 183/2019 & KMA 347/2022)',
        lampiran3Spec:
          'Lampiran 3 (Asesmen Formatif & Rubrik Tartil/Tajwid): Pengantar 2–3 kalimat lengkap, 4 kriteria rubrik praktik membaca Al-Qur’an/Hadis (Kefasihan Makharijul Huruf, Ketepatan Hukum Ilmu Tajwid/Mad/Harokat, Kelancaran Hafalan & Pemahaman Arti, Kerapian Tulisan/Salin Ayat) beserta 4 level skor rinci, dan panduan penilaian harian disertai rumus & konversi predikat.',
        lampiran6Spec:
          'Lampiran 6 (Materi Pembelajaran Lengkap Al-Qur’an Hadis): 1 Ayat Al-Qur’an atau Hadis utama sesuai topik (teks Arab berharakat lengkap, transliterasi, terjemahan resmi Kemenag), 4 paragraf panjang uraianMendalam tentang latar turun/asbabul wurud, kandungan isi ayat/hadis, pesan moral, dan penerapannya, 5 poin tajwidAtauKonsepKunci berisi Kaidah Ilmu Tajwid & Mufradat Ayat, dan 6 poin implementasiKehidupan pengamalan isi kandungan ayat/hadis sehari-hari.',
        glosariumHint: 'istilah penting Al-Qur’an Hadis & Tajwid (seperti Tartil, Makhraj, Mad, Idgham, Qalqalah, Mufradat, Sanad/Matan) & Kurikulum Merdeka',
        extraHint: 'Sertakan teks ayat/hadis berharakat lengkap, hukum tajwid konkret yang terdapat pada bacaan tersebut, serta latihan menulis/menghafal ayat.',
      };
    default:
      return {
        roleDesc: `pakar kurikulum Pendidikan Agama Islam dan Budi Pekerti (PAI & BP) jenjang ${input.jenjang} (Kemendikbudristek & Kemenag RI KMA 347/2022)`,
        lampiran3Spec:
          'Lampiran 3 (Asesmen Formatif & Praktik/Membaca): Pengantar 2–3 kalimat lengkap, 4 kriteria rubrik praktik sesuai topik (Pemahaman Konsep Inti, Ketepatan Pelafalan/Tajwid Dalil, Keterampilan Praktik/Simulasi, Kualitas Karya/LKPD) dengan 4 level skor rinci, dan panduan penilaian harian disertai rumus & konversi predikat.',
        lampiran6Spec:
          'Lampiran 6 (Materi Pembelajaran Lengkap): 1 Dalil Al-Qur’an / Hadis shahih (teks Arab berharakat lengkap, transliterasi, terjemahan Kemenag), 4 paragraf panjang uraianMendalam, 5 poin tajwidAtauKonsepKunci rinci, dan 6 poin implementasiKehidupan sehari-hari.',
        glosariumHint: 'istilah penting PAI & Kurikulum Merdeka lengkap penjelasannya',
        extraHint: 'Sesuaikan bahasa agar ramah anak SD/MI dan kaya keteladanan Islami.',
      };
  }
}

export async function generatePaiModule(input: ModuleFormInput): Promise<GeneratedModuleContent> {
  const ai = getGeminiClient();
  const meetingCount = sanitizePertemuanCount(input.pertemuanCount);
  const normalizedInput: ModuleFormInput = {
    ...input,
    pertemuanCount: meetingCount,
    alokasiWaktu: normalizeAlokasiDisplay(input.alokasiWaktu, meetingCount, input.kelas),
  };
  const isBahasaArab = input.mapel.toLowerCase().includes('bahasa arab');
  const subjectSpec = getSubjectPromptSpec(normalizedInput);

  const systemInstruction = isBahasaArab
    ? `Anda adalah pakar kurikulum Bahasa Arab Madrasah Ibtidaiyah (MI) Kementerian Agama RI (KMA 183 Tahun 2019 & KMA 347 Tahun 2022, Kurikulum Merdeka berbasis Deep Learning).
Susunlah Modul Ajar Bahasa Arab MI, LKPD, dan 10 LAMPIRAN LENGKAP dalam Bahasa Indonesia baku yang Islami (disertai teks/kosakata Arab berharakat lengkap), berfokus pada kata "Murid", dan sangat mendalam sehingga setiap lampiran layak cetak penuh satu halaman A4.

ATURAN WAJIB:
1. Jenjang: ${normalizedInput.jenjang} (Madrasah Ibtidaiyah - memuat Dimensi Profil Lulusan & nilai P5-PPRA Kemenag), Mata Pelajaran: "${normalizedInput.mapel}", ${normalizedInput.fase} / ${normalizedInput.kelas}, Semester ${normalizedInput.semester} (${normalizedInput.semester === '1' ? 'Ganjil' : 'Genap'}).
2. Integrasikan empat keterampilan berbahasa Arab (Maharah al-Lughah): Istima’ (menyimak), Kalam (berbicara/hiwar), Qira’ah (membaca berharakat), dan Kitabah (menulis/merangkai kata Arab) secara proporsional sesuai tingkat kelas ${normalizedInput.kelas} MI.
3. Jumlah Pertemuan WAJIB TEPAT ${meetingCount} pertemuan di dalam pengalamanBelajar.pertemuanList (pertemuanKe: 1${meetingCount >= 2 ? ', 2' : ''}${meetingCount === 3 ? ', 3' : ''}), dengan alokasiWaktu per pertemuan "2 JP × 35 Menit (70 Menit)". Setiap pertemuan berfokus pada subjek "Murid" dan memuat:
   - pendahuluan (8 langkah urutan kegiatan awal dari salam, sapa, doa, presensi, pengondisian kelas, apersepsi, penyampaian materi, hingga tujuan pembelajaran)
   - memahami (Mindful & Meaningful Learning: pengenalan mufradat berharakat, pelafalan, dan makna, 3 langkah konkret)
   - mengaplikasikan (Deep & Differentiated Learning: praktik hiwar/kalam, membaca qira'ah, atau latihan kitabah/tarkib, 3 langkah konkret)
   - refleksiInti (Joyful Learning: permainan bahasa Arab / evaluasi menyenangkan, 2-3 langkah konkret)
   - penutup (3 langkah konkret)
4. Desain Pembelajaran: Tujuan Pembelajaran wajib minimal 5 poin diawali kata "Murid dapat...", dan Alur Tujuan Pembelajaran (alurTujuanPembelajaran / ATP) wajib berisi tahapan alur belajar berurutan dari Pertemuan 1 hingga Pertemuan ${meetingCount} (minimal ${Math.max(3, meetingCount * 2)} tahap) sesuai topik "${normalizedInput.materiPokok}".
5. SETIAP LAMPIRAN (Lampiran 1 sampai Lampiran 10) WAJIB LENGKAP, PANJANG, MENDALAM, DAN KHUSUS UNTUK MAPEL BAHASA ARAB MI (agar penuh 1 halaman A4 per lampiran):
   - Lampiran 1 (Asesmen Diagnostik): Pengantar 3 kalimat lengkap (tujuan, durasi 15 menit awal, manfaat diferensiasi), 5 pertanyaan non-kognitif, 5 pertanyaan kognitif (literasi huruf hijaiyah berharakat & kosakata dasar), dan tindak lanjut pemetaan berdiferensiasi untuk 3 kelompok kesiapan (Perlu Bimbingan, Berkembang, Siap/Mahir).
   - Lampiran 2 (Penilaian Sikap Non-Tes): Pengantar 3 kalimat lengkap (Dimensi Profil Lulusan & P5-PPRA), 4 aspek sikap komunikatif & adab Islami dengan deskripsi lengkap Skor 4, 3, 2, 1, plus keterangan jurnal observasi lengkap rumus skor & rentang predikat.
   - Lampiran 3 (Asesmen Formatif & Praktik Kebahasaan): Pengantar 3 kalimat lengkap, 4 kriteria rubrik praktik berbahasa Arab (Istima’/Makhraj, Kalam/Hiwar, Qira’ah, Kitabah/Harakat) beserta 4 level skor rinci, dan panduan penilaian harian beserta rumus & predikat.
   - Lampiran 4 (Asesmen Sumatif & Kinerja): Pengantar 3 kalimat lengkap, 4 baris kisi-kisi soal (C1–C4), 5 soal Pilihan Ganda Bahasa Arab lengkap A-D (cantumkan lafaz Arab berharakat bila relevan) & kunci jawaban, 3 soal Uraian HOTS kebahasaan (termasuk menyusun/menerjemahkan kalimat sederhana) + pedoman jawaban & skorMaks, serta rumus nilai akhir beserta batas KKTP.
   - Lampiran 5 (Refleksi & Umpan Balik): Pengantar 3 kalimat lengkap, 5 pertanyaan refleksi murid, 5 pertanyaan refleksi guru, dan 4 poin umpan balik teman sebaya.
   - Lampiran 6 (Materi Pembelajaran Lengkap Bahasa Arab MI):
     * dalilNaqli.sumber: tulis "Teks Hiwar / Qira'ah Utama (${normalizedInput.materiPokok})"
     * dalilNaqli.teksArab: teks hiwar (percakapan) atau qira'ah (bacaan) Bahasa Arab BERHARAKAT LENGKAP (4–6 kalimat sesuai ${normalizedInput.kelas})
     * dalilNaqli.transliterasi: transliterasi Latin lengkap teks tersebut agar mudah dibaca murid MI
     * dalilNaqli.terjemahan: terjemahan Bahasa Indonesia lengkap dan natural
     * uraianMendalam: 4 paragraf panjang pembahasan kosakata (mufradat), penggunaan ungkapan dalam dialog, kaidah menulis (kitabah), dan makna adab berbahasa
     * tajwidAtauKonsepKunci: 5–6 poin Mufradat Kunci (lafaz Arab berharakat + transliterasi + arti) serta Kaidah Bahasa (Tarkib) dasar sesuai ${normalizedInput.kelas}
     * implementasiKehidupan: 6 poin pembiasaan berbicara bahasa Arab sederhana & adab komunikasi Islami di madrasah maupun di rumah
   - Lampiran 7 (Media Pembelajaran Digital): Pengantar TPACK 3 kalimat lengkap, 4 media digital pembelajaran Bahasa Arab lengkap jenis, kegunaan dalam kelas (minimal 2 kalimat operasional), & sumber, plus panduan pemanfaatan aman (minimal 3 kalimat termasuk batasan durasi layar & cadangan luring).
   - Lampiran 8 (LKPD Terstruktur Bahasa Arab): Judul LKPD, pengantar 3 kalimat lengkap, 5 petunjuk belajar, tepat ${meetingCount} blok tugasPerPertemuan (masing-masing 4 soal aktif: mencocokkan mufradat Arab berharakat, melengkapi hiwar, menyusun kata/tartibul kalimat, atau latihan menulis/kitabah + catatan jawaban), serta rubrik penilaian LKPD dengan rincian bobot persentase.
   - Lampiran 9 (Pengayaan & Remedial): Pengantar lengkap 3 kalimat, Program Pengayaan (sasaran, tujuan, 5 kegiatan kebahasaan + pelaksanaan rinci), Program Remedial (sasaran, tujuan, 5 kegiatan bimbingan mufradat/hijaiyah + pelaksanaan rinci), dan 6 kolom tabel rekapitulasi.
   - Lampiran 10 (Glosarium & Daftar Pustaka): Minimal 10 istilah penting Bahasa Arab MI & Kurikulum Merdeka (seperti Mufradat, Hiwar, Qira'ah, Istima', Kalam, Kitabah, Tarkib, Makhraj, Deep Learning, KKTP), minimal 5 daftar pustaka resmi Bahasa Arab MI Kemenag RI (KMA 183/2019 & KMA 347/2022), dan catatan pengesahan dokumen.`
    : `Anda adalah ${subjectSpec!.roleDesc} dengan pendekatan Kurikulum Merdeka berbasis Deep Learning.
Susunlah Modul Ajar, LKPD, dan 10 LAMPIRAN LENGKAP dalam Bahasa Indonesia baku yang Islami khusus untuk mata pelajaran "${normalizedInput.mapel}", berfokus pada kata "Murid", dan sangat mendalam sehingga setiap lampiran penuh dan proporsional untuk 1 halaman A4.

ATURAN WAJIB:
1. Jenjang: ${normalizedInput.jenjang} (${normalizedInput.jenjang === 'MI' ? 'Madrasah Ibtidaiyah - memuat Dimensi Profil Lulusan & nilai P5-PPRA Kemenag' : 'Sekolah Dasar - memuat Dimensi Profil Lulusan'}), Mata Pelajaran: "${normalizedInput.mapel}", ${normalizedInput.fase} / ${normalizedInput.kelas}, Semester ${normalizedInput.semester} (${normalizedInput.semester === '1' ? 'Ganjil' : 'Genap'}).
2. Jumlah Pertemuan WAJIB TEPAT ${meetingCount} pertemuan di dalam pengalamanBelajar.pertemuanList (pertemuanKe: 1${meetingCount >= 2 ? ', 2' : ''}${meetingCount === 3 ? ', 3' : ''}), dengan alokasiWaktu per pertemuan "2 JP × 35 Menit (70 Menit)". Setiap pertemuan harus berfokus pada subjek "Murid" dan memuat:
   - pendahuluan (8 langkah urutan kegiatan awal dari salam, sapa, doa, presensi, pengondisian kelas, apersepsi, penyampaian materi, hingga tujuan pembelajaran)
   - memahami (Mindful & Meaningful Learning, 3 langkah konkret)
   - mengaplikasikan (Deep & Differentiated Learning, 3 langkah konkret)
   - refleksiInti (Joyful Learning, 2-3 langkah konkret)
   - penutup (3 langkah konkret)
3. Desain Pembelajaran: Tujuan Pembelajaran wajib minimal 5 poin diawali kata "Murid dapat...", dan Alur Tujuan Pembelajaran (alurTujuanPembelajaran / ATP) wajib berisi tahapan alur belajar berurutan dari Pertemuan 1 hingga Pertemuan ${meetingCount} (minimal ${Math.max(3, meetingCount * 2)} tahap) sesuai mapel "${normalizedInput.mapel}" dan topik "${normalizedInput.materiPokok}".
4. SETIAP LAMPIRAN (Lampiran 1 sampai Lampiran 10) WAJIB LENGKAP, PANJANG, RELEVAN DENGAN MAPEL "${normalizedInput.mapel}", DAN PADAT PENJELASANNYA (penuh 1 halaman A4 per lampiran):
   - Lampiran 1 (Asesmen Diagnostik): Pengantar 3 kalimat lengkap (tujuan, waktu 15 menit awal, manfaat berdiferensiasi), 5 pertanyaan non-kognitif, 5 pertanyaan kognitif khusus materi "${normalizedInput.materiPokok}", dan tindak lanjut pemetaan berdiferensiasi 3 kelompok kesiapan (Perlu Bimbingan, Berkembang, Siap/Mahir).
   - Lampiran 2 (Penilaian Sikap Non-Tes): Pengantar 3 kalimat lengkap (Dimensi Profil Lulusan${normalizedInput.jenjang === 'MI' ? ' & P5-PPRA' : ''}), 4 aspek sikap dengan deskripsi lengkap Skor 4, 3, 2, 1, plus keterangan jurnal observasi lengkap rumus nilai & predikat.
   - ${subjectSpec!.lampiran3Spec}
   - Lampiran 4 (Asesmen Sumatif & Kinerja): Pengantar 3 kalimat lengkap, 4 baris kisi-kisi soal (C1–C4), 5 soal Pilihan Ganda lengkap A-D & kunci jawaban (kunciJawaban wajib 1 huruf A/B/C/D), 3 soal Uraian HOTS + pedoman jawaban & skorMaks, serta rumus nilai akhir beserta batas KKTP.
   - Lampiran 5 (Refleksi & Umpan Balik): Pengantar 3 kalimat lengkap, 5 pertanyaan refleksi murid, 5 pertanyaan refleksi guru, dan 4 poin umpan balik teman sebaya.
   - ${subjectSpec!.lampiran6Spec}
   - Lampiran 7 (Media Pembelajaran Digital): Pengantar TPACK 3 kalimat lengkap, 4 media digital pembelajaran ${normalizedInput.mapel} lengkap jenis, kegunaan dalam kelas (minimal 2 kalimat operasional), & sumber, plus panduan pemanfaatan aman (minimal 3 kalimat termasuk batasan durasi layar & cadangan luring).
   - Lampiran 8 (LKPD Terstruktur): Judul LKPD, pengantar 3 kalimat lengkap, 5 petunjuk belajar, tepat ${meetingCount} blok tugasPerPertemuan (masing-masing 4 soal/aktivitas lengkap sesuai topik "${normalizedInput.materiPokok}" + catatan jawaban), serta rubrik penilaian LKPD lengkap rincian bobot persentase.
   - Lampiran 9 (Pengayaan & Remedial): Pengantar lengkap 3 kalimat, detail Program Pengayaan (sasaran, tujuan, 5 kegiatan + pelaksanaan rinci), Program Remedial (sasaran, tujuan, 5 kegiatan + pelaksanaan rinci), dan 6 kolom tabel rekapitulasi.
   - Lampiran 10 (Glosarium & Daftar Pustaka): Minimal 10 ${subjectSpec!.glosariumHint}, minimal 5 daftar pustaka resmi ${normalizedInput.mapel} Kemenag/Kemendikbud, dan catatan pengesahan dokumen.`;

  const userPrompt = `Susun Modul Ajar & LKPD ${isBahasaArab ? 'Bahasa Arab Madrasah Ibtidaiyah (MI)' : `${normalizedInput.mapel} jenjang ${normalizedInput.jenjang}`} dengan identitas berikut:
- Mata Pelajaran: ${normalizedInput.mapel}
- Fase / Kelas: ${normalizedInput.fase} / ${normalizedInput.kelas}
- Semester: Semester ${normalizedInput.semester} (${normalizedInput.semester === '1' ? 'Ganjil' : 'Genap'})
- Jumlah Pertemuan: ${meetingCount}x Pertemuan
- Alokasi Waktu: ${normalizedInput.alokasiWaktu}
- Tahun Pelajaran: ${normalizedInput.tahunPelajaran}
- Satuan Pendidikan: ${normalizedInput.schoolName}
- Guru Pengampu: ${normalizedInput.teacherName}
- Materi Pokok: ${normalizedInput.materiPokok}
- Capaian Pembelajaran: ${normalizedInput.capaianPembelajaran}
- Tujuan Pembelajaran Awal: ${normalizedInput.tujuanPembelajaran}
- Alur Tujuan Pembelajaran (ATP) Awal: ${normalizedInput.alurTujuanPembelajaran || 'Susun alur tujuan pembelajaran berurutan sesuai pertemuan'}
- Model Pembelajaran: ${normalizedInput.modelPembelajaran}
- Dimensi Profil Lulusan: ${normalizedInput.profilPancasila
    .map((d) =>
      ({
        'Beriman, Bertakwa kepada Tuhan YME, dan Berakhlak Mulia': 'Keimanan dan Ketakwaan terhadap Tuhan YME',
        'Berkebinekaan Global': 'Kewargaan',
        'Bernalar Kritis': 'Penalaran Kritis',
        Kreatif: 'Kreativitas',
        'Bergotong Royong': 'Kolaborasi',
        Mandiri: 'Kemandirian',
      }[d] || d),
    )
    .join(', ')}
- Profil Pelajar Rahmatan lil Alamin: ${normalizedInput.profilRahmatan.join(', ')}
- Catatan Tambahan: ${
    normalizedInput.catatanTambahan ||
    (isBahasaArab
      ? 'Sertakan kosakata (mufradat) berharakat lengkap, dialog hiwar sederhana, dan latihan komunikatif ramah anak MI.'
      : subjectSpec!.extraHint)
  }`;

  try {
    const response = await generateContentWithRetryFallback(ai, {
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: moduleResponseSchema,
      },
    });

    const rawText = (response.text ?? '').trim();
    const parsed = parseJsonSafe<Partial<GeneratedModuleContent>>(rawText);
    return normalizeGeneratedModuleContent(parsed, normalizedInput);
  } catch (err) {
    throw new Error(formatFriendlyGeminiError(err, 'Gagal menyusun modul ajar dengan AI.'));
  }
}

const kktpResponseSchema = {
  type: Type.OBJECT,
  properties: {
    materiPokok: { type: Type.STRING },
    kkmAtauBatasTuntas: { type: Type.INTEGER },
    deskripsiKriteriaUmum: { type: Type.STRING },
    daftarKktp: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          no: { type: Type.INTEGER },
          tujuanPembelajaran: { type: Type.STRING },
          indikatorKetercapaian: { type: Type.STRING },
          baruBerkembang: { type: Type.STRING },
          layak: { type: Type.STRING },
          cakap: { type: Type.STRING },
          mahir: { type: Type.STRING },
        },
        required: [
          'no',
          'tujuanPembelajaran',
          'indikatorKetercapaian',
          'baruBerkembang',
          'layak',
          'cakap',
          'mahir',
        ],
      },
    },
    intervalNilai: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          rentang: { type: Type.STRING },
          predikat: { type: Type.STRING },
          keterangan: { type: Type.STRING },
          tindakLanjut: { type: Type.STRING },
        },
        required: ['rentang', 'predikat', 'keterangan', 'tindakLanjut'],
      },
    },
  },
  required: ['materiPokok', 'kkmAtauBatasTuntas', 'deskripsiKriteriaUmum', 'daftarKktp', 'intervalNilai'],
};

export async function generateKktpFromModule(
  input: ModuleFormInput,
  tujuanPembelajaranList: string[],
): Promise<KktpData> {
  const ai = getGeminiClient();
  const normalizedInput: ModuleFormInput = {
    ...input,
    jenjang: input.jenjang || 'MI',
    kelas: input.kelas || 'Kelas 4',
    fase: input.fase || 'Fase B',
    semester: input.semester === '2' ? '2' : '1',
    mapel: (input.mapel || '').trim() || 'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)',
    materiPokok: (input.materiPokok || '').trim(),
  };
  const isBahasaArab = normalizedInput.mapel.toLowerCase().includes('bahasa arab');
  const cleanTpList = tujuanPembelajaranList.filter((tp) => typeof tp === 'string' && tp.trim().length > 0).map((tp) => tp.trim());
  const fallbackTpFromInput = (normalizedInput.tujuanPembelajaran || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const effectiveTpList =
    cleanTpList.length > 0
      ? cleanTpList
      : fallbackTpFromInput.length > 0
        ? fallbackTpFromInput
        : [normalizedInput.materiPokok];

  const prompt = `Susun Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) Kurikulum Merdeka jenjang ${normalizedInput.jenjang} secara rinci dan terhubung langsung dengan materi berikut:
- Mata Pelajaran: ${normalizedInput.mapel}
- Kelas / Fase / Semester: ${normalizedInput.kelas} / ${normalizedInput.fase} / Semester ${normalizedInput.semester}
- Materi Pelajaran: ${normalizedInput.materiPokok}
- Tujuan Pembelajaran:
${effectiveTpList.map((tp, i) => `${i + 1}. ${tp}`).join('\n')}

WAJIB:
1. Buat daftarKktp sebanyak ${effectiveTpList.length} item (1 item per Tujuan Pembelajaran di atas) dengan indikator ketercapaian dan rubrik 4 level (baruBerkembang, layak, cakap, mahir) yang spesifik pada mata pelajaran ${normalizedInput.mapel} materi "${normalizedInput.materiPokok}".
2. Buat 4 rentang intervalNilai (0–40%, 41–74%, 75–85%, 86–100%) beserta predikat, keterangan, dan tindak lanjut konkret.`;

  try {
    const response = await generateContentWithRetryFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction: `Anda pakar asesmen Kurikulum Merdeka ${isBahasaArab ? 'Bahasa Arab Madrasah Ibtidaiyah (MI)' : `${normalizedInput.mapel} ${normalizedInput.jenjang}`}. Keluarkan JSON valid berbahasa Indonesia baku dan fokus pada kata "Murid".`,
        responseMimeType: 'application/json',
        responseSchema: kktpResponseSchema,
      },
    });

    const rawText = (response.text ?? '').trim();
    const parsed = parseJsonSafe<Partial<KktpData>>(rawText);
    const fallbackKktp = buildAutoKktpFromModule(normalizedInput, {
      ...buildSubjectAwareModuleTemplate(normalizedInput),
      desainPembelajaran: {
        ...buildSubjectAwareModuleTemplate(normalizedInput).desainPembelajaran,
        tujuanPembelajaran: effectiveTpList,
      },
    });

    const rawRows = Array.isArray(parsed.daftarKktp) ? parsed.daftarKktp : [];
    const daftarKktp = effectiveTpList.map((tp, idx) => {
      const fb = fallbackKktp.daftarKktp[idx] ?? fallbackKktp.daftarKktp[0];
      const row = rawRows[idx];
      return {
        no: idx + 1,
        tujuanPembelajaran: tp,
        indikatorKetercapaian: nonEmptyText(row?.indikatorKetercapaian, fb.indikatorKetercapaian),
        baruBerkembang: nonEmptyText(row?.baruBerkembang, fb.baruBerkembang),
        layak: nonEmptyText(row?.layak, fb.layak),
        cakap: nonEmptyText(row?.cakap, fb.cakap),
        mahir: nonEmptyText(row?.mahir, fb.mahir),
      };
    });

    const rawIntervals = Array.isArray(parsed.intervalNilai) ? parsed.intervalNilai : [];
    const intervalNilai =
      rawIntervals.length >= 4
        ? rawIntervals.slice(0, 4).map((iv, idx) => {
            const fb = fallbackKktp.intervalNilai[idx];
            return {
              rentang: nonEmptyText(iv?.rentang, fb.rentang),
              predikat: nonEmptyText(iv?.predikat, fb.predikat),
              keterangan: nonEmptyText(iv?.keterangan, fb.keterangan),
              tindakLanjut: nonEmptyText(iv?.tindakLanjut, fb.tindakLanjut),
            };
          })
        : fallbackKktp.intervalNilai;

    return {
      mapel: normalizedInput.mapel,
      materiPokok: normalizedInput.materiPokok,
      kkmAtauBatasTuntas:
        Number(parsed.kkmAtauBatasTuntas) >= 60 && Number(parsed.kkmAtauBatasTuntas) <= 95
          ? Number(parsed.kkmAtauBatasTuntas)
          : 75,
      deskripsiKriteriaUmum: nonEmptyText(parsed.deskripsiKriteriaUmum, fallbackKktp.deskripsiKriteriaUmum),
      daftarKktp,
      intervalNilai,
    };
  } catch (err) {
    throw new Error(formatFriendlyGeminiError(err, 'Gagal menyusun KKTP otomatis dari AI.'));
  }
}

const bankSoalBatch1Schema = {
  type: Type.OBJECT,
  properties: {
    judulUjian: { type: Type.STRING },
    kisiKisi: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          no: { type: Type.INTEGER },
          tujuanPembelajaran: { type: Type.STRING },
          materiPokok: { type: Type.STRING },
          indikatorSoal: { type: Type.STRING },
          levelKognitif: { type: Type.STRING },
          bentukSoal: { type: Type.STRING },
          nomorSoal: { type: Type.STRING },
        },
        required: ['no', 'tujuanPembelajaran', 'materiPokok', 'indikatorSoal', 'levelKognitif', 'bentukSoal', 'nomorSoal'],
      },
    },
    soalPilihanGanda: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nomor: { type: Type.INTEGER },
          pertanyaan: { type: Type.STRING },
          pilihan: { type: Type.ARRAY, items: { type: Type.STRING } },
          kunciJawaban: { type: Type.STRING },
          pembahasan: { type: Type.STRING },
        },
        required: ['nomor', 'pertanyaan', 'pilihan', 'kunciJawaban', 'pembahasan'],
      },
    },
  },
  required: ['judulUjian', 'kisiKisi', 'soalPilihanGanda'],
};

const bankSoalBatch2Schema = {
  type: Type.OBJECT,
  properties: {
    kisiKisi: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          no: { type: Type.INTEGER },
          tujuanPembelajaran: { type: Type.STRING },
          materiPokok: { type: Type.STRING },
          indikatorSoal: { type: Type.STRING },
          levelKognitif: { type: Type.STRING },
          bentukSoal: { type: Type.STRING },
          nomorSoal: { type: Type.STRING },
        },
        required: ['no', 'tujuanPembelajaran', 'materiPokok', 'indikatorSoal', 'levelKognitif', 'bentukSoal', 'nomorSoal'],
      },
    },
    soalPilihanGanda: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nomor: { type: Type.INTEGER },
          pertanyaan: { type: Type.STRING },
          pilihan: { type: Type.ARRAY, items: { type: Type.STRING } },
          kunciJawaban: { type: Type.STRING },
          pembahasan: { type: Type.STRING },
        },
        required: ['nomor', 'pertanyaan', 'pilihan', 'kunciJawaban', 'pembahasan'],
      },
    },
    soalEsai: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nomor: { type: Type.INTEGER },
          pertanyaan: { type: Type.STRING },
          pedomanJawaban: { type: Type.STRING },
          skorMaks: { type: Type.INTEGER },
        },
        required: ['nomor', 'pertanyaan', 'pedomanJawaban', 'skorMaks'],
      },
    },
    rumusNilaiAkhir: { type: Type.STRING },
  },
  required: ['kisiKisi', 'soalPilihanGanda', 'soalEsai', 'rumusNilaiAkhir'],
};

export async function generateBankSoal50(
  input: ModuleFormInput,
  content: GeneratedModuleContent,
): Promise<BankSoalData> {
  const ai = getGeminiClient();
  const profile = getSubjectProfile(input.mapel);
  const isBahasaArab = profile.key === 'bahasa-arab';

  const materialContext = `
IDENTITAS PEMBELAJARAN:
- Jenjang / Kelas / Semester: ${input.jenjang} / ${input.kelas} (${input.fase}) / Semester ${input.semester}
- Mata Pelajaran: ${input.mapel}
- Materi Pokok: ${input.materiPokok}
- Capaian Pembelajaran: ${input.capaianPembelajaran}
- Tujuan Pembelajaran:
${content.desainPembelajaran.tujuanPembelajaran.map((tp, i) => `${i + 1}. ${tp}`).join('\n')}
- ${profile.lampiran6DalilBoxLabel}: ${content.lampiran6MateriLengkap.dalilNaqli.sumber} (${content.lampiran6MateriLengkap.dalilNaqli.terjemahan})
- Ringkasan Materi & Konsep Kunci:
${content.lampiran6MateriLengkap.uraianMendalam.join('\n')}
${content.lampiran6MateriLengkap.tajwidAtauKonsepKunci.join('; ')}
- ${profile.lampiran6ImplementasiHeading}: ${content.lampiran6MateriLengkap.implementasiKehidupan.join('; ')}
`.trim();

  const sys = `Anda adalah penyusun naskah soal evaluasi resmi ${input.mapel} jenjang ${input.jenjang} (${input.kelas}) Kurikulum Merdeka. Semua soal wajib akurat, ramah anak ${input.jenjang}, variatif tingkat kognitif (C1-C4/HOTS), dan terhubung langsung dengan materi yang diajarkan guru.${isBahasaArab ? ' Sertakan lafaz Arab berharakat lengkap untuk soal kosakata (mufradat), dialog (hiwar), bacaan (qira’ah), dan tarkib Bahasa Arab MI.' : ''} Setiap soal Pilihan Ganda WAJIB memiliki tepat 4 opsi berawalan "A. ", "B. ", "C. ", "D. ", dan kunciJawaban tepat 1 huruf (A/B/C/D).`;

  const promptBatch1 = `${materialContext}

TUGAS BATCH 1:
1. Buat judulUjian resmi untuk materi ini.
2. Buat tepat 10 baris kisi-kisi soal (no 1 sampai 10) yang memetakan soal Pilihan Ganda nomor 1–25.
3. Buat TEPAT 25 soal Pilihan Ganda bernomor 1 sampai 25 yang menguji ${
    isBahasaArab
      ? 'penguasaan kosakata (mufradat) Arab berharakat beserta artinya, terjemahan kalimat sederhana, ungkapan sapaan/perkenalan dalam hiwar, dan pemahaman dasar sesuai materi di atas'
      : profile.key === 'fikih'
        ? 'pemahaman hukum fikih, rukun dan syarat sah ibadah, bacaan niat/doa, dan contoh tata cara praktik ibadah sesuai materi di atas'
        : profile.key === 'ski'
          ? 'pemahaman latar peristiwa, tokoh penting, kronologi sejarah Islam, dan hikmah dasar sesuai materi di atas'
          : 'pemahaman konsep dasar, arti/makna, dalil naqli, kaidah tajwid/konsep kunci, dan contoh sikap sehari-hari sesuai materi di atas'
  }.`;

  const promptBatch2 = `${materialContext}

TUGAS BATCH 2:
1. Buat 10 baris kisi-kisi lanjutan (no 11 sampai 20) yang memetakan soal Pilihan Ganda nomor 26–50 serta 5 soal Esai (nomor 1–5).
2. Buat TEPAT 25 soal Pilihan Ganda bernomor 26 sampai 50 (berbeda dari konsep soal 1–25: fokus pada ${
    isBahasaArab
      ? 'melengkapi dialog (hiwar) rumpang, pemahaman isi bacaan pendek (qira’ah), penerapan tarkib/qawaid dasar (isim isyarah/dhamir/mubtada-khabar/fi’il sesuai kelas), dan menyusun kata acak berbahasa Arab'
      : profile.key === 'fikih'
        ? 'analisis studi kasus sah/tidaknya ibadah, penerapan ketentuan fikih di madrasah/rumah, dan soal HOTS kontekstual MI'
        : profile.key === 'ski'
          ? 'analisis hikmah/ibrah sejarah, membandingkan keteladanan tokoh Islam, dan soal HOTS kontekstual MI'
          : 'analisis studi kasus kelas/rumah, penerapan akhlak mulia, identifikasi hikmah, dan soal HOTS kontekstual SD/MI'
  }).
3. Buat TEPAT 5 soal Esai (Uraian) bernomor 1 sampai 5 beserta pedomanJawaban lengkap dan skorMaks masing-masing (misal 10 per soal)${
    isBahasaArab
      ? ', mencakup terjemahan kalimat Arab-Indonesia/Indonesia-Arab, melengkapi dialog, dan menyusun kalimat Arab sederhana berharakat'
      : ''
  }.
4. Berikan rumusNilaiAkhir yang menggabungkan skor 50 PG dan 5 Esai menjadi skala 0–100.`;

  try {
    const [res1, res2] = await Promise.all([
      generateContentWithRetryFallback(ai, {
        contents: promptBatch1,
        config: {
          systemInstruction: sys,
          responseMimeType: 'application/json',
          responseSchema: bankSoalBatch1Schema,
        },
      }),
      generateContentWithRetryFallback(ai, {
        contents: promptBatch2,
        config: {
          systemInstruction: sys,
          responseMimeType: 'application/json',
          responseSchema: bankSoalBatch2Schema,
        },
      }),
    ]);

    const b1 = parseJsonSafe<{
      judulUjian: string;
      kisiKisi: BankSoalData['kisiKisi'];
      soalPilihanGanda: BankSoalData['soalPilihanGanda'];
    }>((res1.text ?? '').trim());
    const b2 = parseJsonSafe<{
      kisiKisi: BankSoalData['kisiKisi'];
      soalPilihanGanda: BankSoalData['soalPilihanGanda'];
      soalEsai: BankSoalData['soalEsai'];
      rumusNilaiAkhir: string;
    }>((res2.text ?? '').trim());

    const mergedPg = [...(b1.soalPilihanGanda || []), ...(b2.soalPilihanGanda || [])].map((q, idx) => ({
      ...q,
      nomor: idx + 1,
      pilihan: normalizePgOptions(q.pilihan, ['A. Pilihan A', 'B. Pilihan B', 'C. Pilihan C', 'D. Pilihan D']),
      kunciJawaban: normalizePgKey(q.kunciJawaban),
    }));
    const mergedKisi = [...(b1.kisiKisi || []), ...(b2.kisiKisi || [])].map((k, idx) => ({
      ...k,
      no: idx + 1,
      materiPokok: nonEmptyText(k.materiPokok, input.materiPokok),
    }));
    const mergedEsai = (b2.soalEsai || []).slice(0, 5).map((e, idx) => ({
      ...e,
      nomor: idx + 1,
      skorMaks: Number(e.skorMaks) > 0 ? Number(e.skorMaks) : 10,
    }));

    return {
      materiPokok: input.materiPokok,
      judulUjian: b1.judulUjian || `Asesmen Sumatif ${input.mapel}: ${input.materiPokok}`,
      kisiKisi: mergedKisi,
      soalPilihanGanda: mergedPg,
      soalEsai: mergedEsai,
      rumusNilaiAkhir:
        b2.rumusNilaiAkhir ||
        'Skor PG (50 soal × 1 = 50) + Skor Esai (5 soal × 10 = 50) = Total Skor Maksimal 100.',
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    throw new Error(formatFriendlyGeminiError(err, 'Gagal menyusun Kisi-Kisi & 50 Soal otomatis.'));
  }
}
