export type UserRole = 'admin' | 'teacher';
export type ActiveMode = 'admin' | 'teacher';
export type JenjangType = 'SD' | 'MI';
export type SemesterType = '1' | '2';
export type PertemuanCount = 1 | 2 | 3;

export interface SignaturePlacement {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface SignaturePlacementMap {
  headmasterSignature: SignaturePlacement;
  schoolStamp: SignaturePlacement;
  teacherSignature: SignaturePlacement;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  nip: string;
  schoolName: string;
  isActive: boolean;
  mustChangePassword: boolean;
  activeMode: ActiveMode;
  createdAt: string;
  moduleCount?: number;
  teacherSignature?: string;
  headmasterSignature?: string;
  schoolStamp?: string;
  signaturePlacements?: SignaturePlacementMap;
}

export interface ModuleFormInput {
  jenjang: JenjangType;
  mapel: string;
  fase: 'Fase A' | 'Fase B' | 'Fase C';
  kelas: string;
  semester: SemesterType;
  pertemuanCount: PertemuanCount;
  alokasiWaktu: string;
  tahunPelajaran: string;
  schoolName: string;
  teacherName: string;
  teacherNip: string;
  headmasterName: string;
  headmasterNip: string;
  kotaTanggal: string;
  materiPokok: string;
  capaianPembelajaran: string;
  tujuanPembelajaran: string;
  alurTujuanPembelajaran?: string;
  modelPembelajaran: string;
  profilPancasila: string[];
  profilRahmatan: string[];
  catatanTambahan: string;
  teacherSignature?: string;
  headmasterSignature?: string;
  schoolStamp?: string;
  signaturePlacements?: SignaturePlacementMap;
}

export interface PertemuanDetail {
  pertemuanKe: number;
  judulPertemuan: string;
  alokasiWaktu: string;
  tujuanKhusus: string;
  pendahuluan: string[];
  memahami: string[];
  mengaplikasikan: string[];
  refleksiInti: string[];
  penutup: string[];
}

export interface GeneratedModuleContent {
  desainPembelajaran: {
    tujuanPembelajaran: string[];
    alurTujuanPembelajaran?: string[];
    pemahamanBermakna: string;
    pertanyaanPemantik: string[];
    kemitraanPembelajaran: string;
    lingkunganPembelajaran: string;
    pemanfaatanDigital: string;
  };
  pengalamanBelajar: {
    pertemuanList: PertemuanDetail[];
  };
  asesmenRingkasan: {
    diagnostik: string;
    formatif: string;
    sumatif: string;
  };
  lampiran1Diagnostik: {
    pengantar: string;
    instrumenNonKognitif: string[];
    instrumenKognitif: string[];
    tindakLanjutPemetaan: string;
  };
  lampiran2PenilaianSikap: {
    pengantar: string;
    aspekSikap: {
      aspek: string;
      indikator: string;
      skor4: string;
      skor3: string;
      skor2: string;
      skor1: string;
    }[];
    jurnalObservasiKeterangan: string;
  };
  lampiran3AsesmenFormatif: {
    pengantar: string;
    rubrikPraktik: {
      kriteria: string;
      sangatBaik: string;
      baik: string;
      cukup: string;
      perluBimbingan: string;
    }[];
    panduanPenilaianHarian: string;
  };
  lampiran4AsesmenSumatif: {
    pengantar: string;
    kisiKisi: {
      no: number;
      indikator: string;
      levelKognitif: string;
      bentukSoal: string;
    }[];
    soalPilihanGanda: {
      nomor: number;
      pertanyaan: string;
      pilihan: string[];
      kunciJawaban: string;
    }[];
    soalUraian: {
      nomor: number;
      pertanyaan: string;
      pedomanJawaban: string;
      skorMaks: number;
    }[];
    rumusNilaiAkhir: string;
  };
  lampiran5Refleksi: {
    pengantar: string;
    refleksiPesertaDidik: string[];
    refleksiPendidik: string[];
    lembarUmpanBalikTeman: string[];
  };
  lampiran6MateriLengkap: {
    judulMateri: string;
    dalilNaqli: {
      sumber: string;
      teksArab: string;
      transliterasi: string;
      terjemahan: string;
    };
    uraianMendalam: string[];
    tajwidAtauKonsepKunci: string[];
    implementasiKehidupan: string[];
  };
  lampiran7MediaDigital: {
    pengantar: string;
    daftarMedia: {
      namaMedia: string;
      jenis: string;
      kegunaanDalamKelas: string;
      tautanAtauSumber: string;
    }[];
    panduanPemanfaatanAman: string;
  };
  lampiran8Lkpd: {
    judulLkpd: string;
    pengantar: string;
    petunjukBelajar: string[];
    tugasPerPertemuan: {
      nomor: number;
      judulAktivitas: string;
      instruksi: string;
      daftarSoal: string[];
      catatanJawaban: string;
    }[];
    rubrikPenilaianLkpd: string;
  };
  lampiran9PengayaanRemedial: {
    pengantar: string;
    programPengayaan: {
      sasaran: string;
      tujuan: string;
      kegiatan: string[];
      pelaksanaan: string;
    };
    programRemedial: {
      sasaran: string;
      tujuan: string;
      kegiatan: string[];
      pelaksanaan: string;
    };
    kolomRekap: string[];
  };
  lampiran10GlosariumPustaka: {
    glosarium: {
      istilah: string;
      penjelasan: string;
    }[];
    daftarPustaka: string[];
    catatanPengesahan: string;
  };
  kktp?: KktpData;
  bankSoal50?: BankSoalData;
}

export interface KktpItem {
  no: number;
  tujuanPembelajaran: string;
  indikatorKetercapaian: string;
  baruBerkembang: string;
  layak: string;
  cakap: string;
  mahir: string;
}

export interface KktpData {
  mapel?: string;
  materiPokok: string;
  kkmAtauBatasTuntas: number;
  deskripsiKriteriaUmum: string;
  daftarKktp: KktpItem[];
  intervalNilai: {
    rentang: string;
    predikat: string;
    keterangan: string;
    tindakLanjut: string;
  }[];
}

export interface BankSoalKisiItem {
  no: number;
  tujuanPembelajaran: string;
  materiPokok: string;
  indikatorSoal: string;
  levelKognitif: string;
  bentukSoal: string;
  nomorSoal: string;
}

export interface BankSoalPgItem {
  nomor: number;
  pertanyaan: string;
  pilihan: string[];
  kunciJawaban: string;
  pembahasan: string;
}

export interface BankSoalEsaiItem {
  nomor: number;
  pertanyaan: string;
  pedomanJawaban: string;
  skorMaks: number;
}

export interface BankSoalData {
  materiPokok: string;
  judulUjian: string;
  kisiKisi: BankSoalKisiItem[];
  soalPilihanGanda: BankSoalPgItem[];
  soalEsai: BankSoalEsaiItem[];
  rumusNilaiAkhir: string;
  generatedAt: string;
}

export type AttendanceStatus = 'H' | 'S' | 'I' | 'A';

export interface StudentRosterItem {
  id: string;
  nis: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
}

export interface ClassAttendanceState {
  id?: number;
  kelas: string;
  semester: SemesterType;
  mapel: string;
  tahunPelajaran: string;
  students: StudentRosterItem[];
  records: Record<string, AttendanceStatus>;
  pertemuanMeta: Record<string, { tanggal: string; materiPokok: string; catatan: string }>;
  updatedAt?: string;
}

export interface QuizScoreEntry {
  id: string;
  nama: string;
  nis?: string;
  skor: number;
  catatan?: string;
}

export interface QuizCertificateState {
  id?: number;
  kelas: string;
  semester: SemesterType;
  mapel: string;
  tahunPelajaran: string;
  judulQuis: string;
  tanggalTerbit: string;
  nomorAwal: string;
  entries: QuizScoreEntry[];
  updatedAt?: string;
}

export interface SavedModuleRecord {
  id: number;
  userId: number;
  authorName?: string;
  authorEmail?: string;
  title: string;
  jenjang: JenjangType;
  mapel: string;
  fase: string;
  kelas: string;
  semester: SemesterType;
  pertemuanCount: PertemuanCount;
  schoolName: string;
  teacherName: string;
  input: ModuleFormInput;
  content: GeneratedModuleContent;
  createdAt: string;
  updatedAt: string;
}
