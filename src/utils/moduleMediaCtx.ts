import { normalizeAlokasiDisplay, syncModulePertemuanConsistency } from '../data/paiCurriculum';
import type { GeneratedModuleContent, ModuleFormInput } from '../types/module';

export interface MediaQuizQuestionPayload {
  nomor: number;
  pertanyaan: string;
  pilihan: string[];
  kunciJawaban: string;
  pembahasan?: string;
}

export interface MediaAttendanceStudent {
  nama: string;
  nis?: string;
}

export function buildUnifiedMediaCtx(
  input: ModuleFormInput,
  content?: GeneratedModuleContent | null,
  attendanceStudents?: MediaAttendanceStudent[],
): Record<string, unknown> {
  const synced = content ? syncModulePertemuanConsistency(input, content) : null;
  const effectiveInput = synced ? synced.input : input;
  const effectiveContent = synced ? synced.content : content;
  const effectiveAlokasi = normalizeAlokasiDisplay(
    effectiveInput.alokasiWaktu,
    effectiveInput.pertemuanCount,
    effectiveInput.kelas,
  );

  const seenQuestions = new Set<string>();
  const combinedQuestions: MediaQuizQuestionPayload[] = [];

  const pushQuestion = (q: {
    nomor?: number;
    pertanyaan?: string;
    pilihan?: string[];
    kunciJawaban?: string;
    pembahasan?: string;
  }) => {
    const text = (q.pertanyaan || '').trim();
    if (!text || !Array.isArray(q.pilihan) || q.pilihan.length < 2) return;
    const key = text.toLowerCase();
    if (seenQuestions.has(key)) return;
    seenQuestions.add(key);
    combinedQuestions.push({
      nomor: combinedQuestions.length + 1,
      pertanyaan: text,
      pilihan: q.pilihan.slice(0, 5),
      kunciJawaban: (q.kunciJawaban || 'A').trim(),
      pembahasan: (q.pembahasan || '').trim(),
    });
  };

  if (effectiveContent?.lampiran4AsesmenSumatif?.soalPilihanGanda) {
    effectiveContent.lampiran4AsesmenSumatif.soalPilihanGanda.forEach(pushQuestion);
  }
  if (effectiveContent?.bankSoal50?.soalPilihanGanda) {
    effectiveContent.bankSoal50.soalPilihanGanda.forEach(pushQuestion);
  }

  return {
    jenjang: effectiveInput.jenjang,
    fase: effectiveInput.fase,
    mapel: effectiveInput.mapel,
    kelas: effectiveInput.kelas,
    semester: effectiveInput.semester,
    pertemuanCount: effectiveInput.pertemuanCount,
    tahunPelajaran: effectiveInput.tahunPelajaran,
    modelPembelajaran: effectiveInput.modelPembelajaran,
    alokasiWaktu: effectiveAlokasi,
    materiPokok: effectiveInput.materiPokok,
    capaianPembelajaran: effectiveInput.capaianPembelajaran,
    tujuanPembelajaranInput: effectiveInput.tujuanPembelajaran,
    alurTujuanPembelajaranInput: effectiveInput.alurTujuanPembelajaran || '',
    schoolName: effectiveInput.schoolName,
    teacherName: effectiveInput.teacherName,
    teacherNip: effectiveInput.teacherNip,
    headmasterName: effectiveInput.headmasterName,
    headmasterNip: effectiveInput.headmasterNip,
    kotaTanggal: effectiveInput.kotaTanggal,
    headmasterSignature: effectiveInput.headmasterSignature || '',
    schoolStamp: effectiveInput.schoolStamp || '',
    teacherSignature: effectiveInput.teacherSignature || '',
    signaturePlacements: effectiveInput.signaturePlacements || null,
    ...(effectiveContent
      ? {
          module: {
            tujuanPembelajaran: effectiveContent.desainPembelajaran?.tujuanPembelajaran || [],
            alurTujuanPembelajaran: effectiveContent.desainPembelajaran?.alurTujuanPembelajaran || [],
            pemahamanBermakna: effectiveContent.desainPembelajaran?.pemahamanBermakna || '',
            pertanyaanPemantik: effectiveContent.desainPembelajaran?.pertanyaanPemantik || [],
            materi: {
              judulMateri: effectiveContent.lampiran6MateriLengkap?.judulMateri || effectiveInput.materiPokok,
              dalilNaqli: effectiveContent.lampiran6MateriLengkap?.dalilNaqli || null,
              uraianMendalam: effectiveContent.lampiran6MateriLengkap?.uraianMendalam || [],
              tajwidAtauKonsepKunci: effectiveContent.lampiran6MateriLengkap?.tajwidAtauKonsepKunci || [],
              implementasiKehidupan: effectiveContent.lampiran6MateriLengkap?.implementasiKehidupan || [],
            },
            pertemuanList: (effectiveContent.pengalamanBelajar?.pertemuanList || []).map((p) => ({
              pertemuanKe: p.pertemuanKe,
              judulPertemuan: p.judulPertemuan,
              alokasiWaktu: p.alokasiWaktu,
              tujuanKhusus: p.tujuanKhusus,
              memahami: p.memahami || [],
              mengaplikasikan: p.mengaplikasikan || [],
              refleksiInti: p.refleksiInti || [],
            })),
            soalPilihanGanda: combinedQuestions.slice(0, 50),
            refleksiSiswa: effectiveContent.lampiran5Refleksi?.refleksiPesertaDidik || [],
            refleksiGuru: effectiveContent.lampiran5Refleksi?.refleksiPendidik || [],
            mediaDigital: effectiveContent.lampiran7MediaDigital?.daftarMedia || [],
          },
        }
      : {}),
    ...(Array.isArray(attendanceStudents) && attendanceStudents.length > 0
      ? { attendanceStudents }
      : {}),
  };
}
