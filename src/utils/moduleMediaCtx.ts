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

  if (content?.lampiran4AsesmenSumatif?.soalPilihanGanda) {
    content.lampiran4AsesmenSumatif.soalPilihanGanda.forEach(pushQuestion);
  }
  if (content?.bankSoal50?.soalPilihanGanda) {
    content.bankSoal50.soalPilihanGanda.forEach(pushQuestion);
  }

  return {
    jenjang: input.jenjang,
    fase: input.fase,
    mapel: input.mapel,
    kelas: input.kelas,
    semester: input.semester,
    tahunPelajaran: input.tahunPelajaran,
    modelPembelajaran: input.modelPembelajaran,
    alokasiWaktu: input.alokasiWaktu,
    materiPokok: input.materiPokok,
    capaianPembelajaran: input.capaianPembelajaran,
    tujuanPembelajaranInput: input.tujuanPembelajaran,
    alurTujuanPembelajaranInput: input.alurTujuanPembelajaran || '',
    schoolName: input.schoolName,
    teacherName: input.teacherName,
    teacherNip: input.teacherNip,
    headmasterName: input.headmasterName,
    headmasterNip: input.headmasterNip,
    kotaTanggal: input.kotaTanggal,
    headmasterSignature: input.headmasterSignature || '',
    schoolStamp: input.schoolStamp || '',
    teacherSignature: input.teacherSignature || '',
    signaturePlacements: input.signaturePlacements || null,
    ...(content
      ? {
          module: {
            tujuanPembelajaran: content.desainPembelajaran?.tujuanPembelajaran || [],
            alurTujuanPembelajaran: content.desainPembelajaran?.alurTujuanPembelajaran || [],
            pemahamanBermakna: content.desainPembelajaran?.pemahamanBermakna || '',
            pertanyaanPemantik: content.desainPembelajaran?.pertanyaanPemantik || [],
            materi: {
              judulMateri: content.lampiran6MateriLengkap?.judulMateri || input.materiPokok,
              dalilNaqli: content.lampiran6MateriLengkap?.dalilNaqli || null,
              uraianMendalam: content.lampiran6MateriLengkap?.uraianMendalam || [],
              tajwidAtauKonsepKunci: content.lampiran6MateriLengkap?.tajwidAtauKonsepKunci || [],
              implementasiKehidupan: content.lampiran6MateriLengkap?.implementasiKehidupan || [],
            },
            pertemuanList: (content.pengalamanBelajar?.pertemuanList || []).map((p) => ({
              pertemuanKe: p.pertemuanKe,
              judulPertemuan: p.judulPertemuan,
              alokasiWaktu: p.alokasiWaktu,
              tujuanKhusus: p.tujuanKhusus,
              memahami: p.memahami || [],
              mengaplikasikan: p.mengaplikasikan || [],
              refleksiInti: p.refleksiInti || [],
            })),
            soalPilihanGanda: combinedQuestions.slice(0, 50),
            refleksiSiswa: content.lampiran5Refleksi?.refleksiPesertaDidik || [],
            refleksiGuru: content.lampiran5Refleksi?.refleksiPendidik || [],
            mediaDigital: content.lampiran7MediaDigital?.daftarMedia || [],
          },
        }
      : {}),
    ...(Array.isArray(attendanceStudents) && attendanceStudents.length > 0
      ? { attendanceStudents }
      : {}),
  };
}
