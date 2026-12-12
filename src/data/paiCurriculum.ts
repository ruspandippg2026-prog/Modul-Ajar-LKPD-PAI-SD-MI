import type {
  GeneratedModuleContent,
  JenjangType,
  ModuleFormInput,
  PertemuanCount,
  SemesterType,
} from '../types/module.ts';

export const MAPEL_BY_JENJANG: Record<JenjangType, string[]> = {
  SD: ['Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)'],
  MI: [
    "Al-Qur'an Hadis",
    'Akidah Akhlak',
    'Fikih',
    'Sejarah Kebudayaan Islam (SKI)',
    'Bahasa Arab',
    'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)',
  ],
};

export const FASE_KELAS_OPTIONS: { fase: 'Fase A' | 'Fase B' | 'Fase C'; kelasList: string[] }[] = [
  { fase: 'Fase A', kelasList: ['Kelas 1', 'Kelas 2'] },
  { fase: 'Fase B', kelasList: ['Kelas 3', 'Kelas 4'] },
  { fase: 'Fase C', kelasList: ['Kelas 5', 'Kelas 6'] },
];

export const MODEL_PEMBELAJARAN_OPTIONS = [
  'Problem Based Learning (PBL) & Deep Learning',
  'Project Based Learning (PjBL)',
  'Discovery Learning',
  'Cooperative Learning (Make a Match & Diskusi Kelompok)',
  'Contextual Teaching and Learning (CTL)',
  'Pembelajaran Berdiferensiasi (Mindful, Meaningful, Joyful)',
];

export const PROFIL_PANCASILA_OPTIONS = [
  'Keimanan dan Ketakwaan terhadap Tuhan YME',
  'Kewargaan',
  'Penalaran Kritis',
  'Kreativitas',
  'Kolaborasi',
  'Kemandirian',
  'Kesehatan',
  'Komunikasi',
];

export const LEGACY_PROFIL_TO_LULUSAN_MAP: Record<string, string> = {
  'Beriman, Bertakwa kepada Tuhan YME, dan Berakhlak Mulia': 'Keimanan dan Ketakwaan terhadap Tuhan YME',
  'Berkebinekaan Global': 'Kewargaan',
  'Bernalar Kritis': 'Penalaran Kritis',
  Kreatif: 'Kreativitas',
  'Bergotong Royong': 'Kolaborasi',
  Mandiri: 'Kemandirian',
};

export function normalizeDimensiProfilLulusan(dim: string): string {
  return LEGACY_PROFIL_TO_LULUSAN_MAP[dim] || dim;
}

export const PROFIL_PANCASILA_DETAILS: Record<string, { elemen: string; deskripsi: string }> = {
  'Keimanan dan Ketakwaan terhadap Tuhan YME': {
    elemen: 'Penghayatan spiritual, pelaksanaan ibadah, dan akhlak mulia dalam kehidupan sehari-hari',
    deskripsi:
      'Murid memahami ajaran Islam serta menghayati sifat-sifat mulia Allah Swt., membiasakan ibadah salat, berdoa, dan bersuci, bersikap jujur, santun kepada orang tua dan guru, serta menebarkan kasih sayang kepada sesama.',
  },
  Kewargaan: {
    elemen: 'Cinta tanah air, kebinekaan, kepatuhan pada norma sosial, dan moderasi beragama',
    deskripsi:
      'Murid menghargai keberagaman latar belakang, karakter, dan kebiasaan teman di kelas serta masyarakat, menjaga kerukunan dan keadilan sosial, serta mengamalkan nilai Islam rahmatan lil ‘alamin dalam kehidupan berbangsa.',
  },
  'Penalaran Kritis': {
    elemen: 'Memperoleh dan memproses informasi, menganalisis dalil dan fakta, serta menyimpulkan secara bijak',
    deskripsi:
      'Murid mampu menggali makna kandungan ayat Al-Qur’an, hadis, maupun konsep akidah dan fikih, menganalisis keterkaitannya dengan peristiwa sehari-hari di sekolah secara objektif, serta menyimpulkan solusi yang bijak.',
  },
  Kreativitas: {
    elemen: 'Menghasilkan gagasan orisinal, karya inovatif, dan tindakan yang bermakna',
    deskripsi:
      'Murid mengekspresikan pemahaman nilai keislaman melalui karya kreatif berupa tulisan kaligrafi, poster mini ajakan kebaikan, peta konsep, atau simulasi bermain peran di depan kelas.',
  },
  Kolaborasi: {
    elemen: 'Kerja sama kelompok, kepedulian sosial, dan berbagi peran dalam kebaikan',
    deskripsi:
      'Murid aktif bekerja sama dalam diskusi dan proyek kelompok, saling membantu teman saat belajar maupun menghafal materi, membagi tugas secara adil, serta menjaga kebersihan lingkungan kelas bersama.',
  },
  Kemandirian: {
    elemen: 'Kesadaran diri, tanggung jawab belajar, inisiatif, dan regulasi diri',
    deskripsi:
      'Murid menunjukkan tanggung jawab dalam menyelesaikan tugas LKPD, asesmen, dan hafalan secara jujur, berinisiatif berlatih membaca lafaz Arab secara mandiri, serta mampu mengendalikan emosi dengan baik.',
  },
  Kesehatan: {
    elemen: 'Kebugaran fisik, pembiasaan thaharah/kebersihan diri, serta ketenangan mental dan spiritual',
    deskripsi:
      'Murid membiasakan perilaku hidup bersih dan sehat sesuai tuntunan Islam (thaharah, menjaga kebersihan badan, pakaian, dan lingkungan), serta menjaga kesehatan jiwa melalui zikir, doa, dan pengelolaan emosi.',
  },
  Komunikasi: {
    elemen: 'Menyampaikan gagasan secara lisan dan tulisan yang santun, dialog efektif, serta literasi dalil',
    deskripsi:
      'Murid mampu melafalkan ayat Al-Qur’an, hadis, dan doa dengan fasih, menyampaikan pendapat serta hasil diskusi secara santun dan jelas, serta menyimak tanggapan teman dengan sikap empati.',
  },
};

export function getDimensiProfilLulusanDetail(dim: string): {
  label: string;
  detail?: { elemen: string; deskripsi: string };
} {
  const normalized = normalizeDimensiProfilLulusan(dim);
  return {
    label: normalized,
    detail: PROFIL_PANCASILA_DETAILS[normalized],
  };
}

export const PROFIL_RAHMATAN_OPTIONS = [
  'Berkeadaban (Ta’addub)',
  'Keteladanan (Qudwah)',
  'Kewarganegaraan dan Kebangsaan (Muwatanah)',
  'Mengambil Jalan Tengah (Tawassut)',
  'Berimbang (Tawazun)',
  'Lurus dan Tegas (I’tidal)',
  'Kesetaraan (Musawah)',
  'Musyawarah (Syura)',
  'Toleransi (Tasamuh)',
  'Dinamis dan Inovatif (Tathawwur wa Ibtikar)',
];

export const TOPIK_REKOMENDASI: Record<string, Record<SemesterType, string[]>> = {
  'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)|Kelas 1': {
    '1': [
      'Aku Cinta Al-Qur’an (Mengenal Huruf Hijaiyah & Q.S. Al-Fatihah)',
      'Mengenal Rukun Iman (Iman kepada Allah Swt. & Rasul-Nya)',
      'Aku Suka Membaca Basmalah dan Hamdalah',
      'Mengenal Rukun Islam dan Dua Kalimat Syahadat',
      'Nabi dan Rasul Panutanku (Kisah Nabi Adam a.s.)',
    ],
    '2': [
      'Al-Qur’an Pedoman Hidupku (Mengenal Harakat & Q.S. Al-Ikhlas)',
      'Mengenal Asmaulhusna (Ar-Rahman dan Ar-Rahim)',
      'Aku Anak Saleh (Berterima Kasih dan Disiplin)',
      'Bersuci Itu Mudah (Mengenal Tata Cara Berwudu dan Tayamum)',
      'Kasih Sayang terhadap Sesama (Kisah Teladan Nabi Muhammad saw.)',
    ],
  },
  'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)|Kelas 2': {
    '1': [
      'Ayo Belajar Al-Qur’an (Q.S. An-Nas dan Huruf Hijaiyah Bersambung)',
      'Mari Mengenal Allah Swt. melalui Asmaulhusna (Al-Hafiz, Al-Wali, Al-Alim, Al-Khabir)',
      'Ayo Berperilaku Terpuji (Sayang Kepada Sesama, Empati, dan Jujur)',
      'Alhamdulillah Aku Bisa Salat (Azan, Iqamah, dan Salat Fardu)',
      'Keteladanan Nabi Nuh a.s. (Sabar dan Kerja Keras)',
    ],
    '2': [
      'Senang Bisa Membaca Al-Qur’an (Q.S. Al-Falaq dan Q.S. Al-Kausar)',
      'Malaikat-Malaikat Allah Swt. dan Tugasnya',
      'Aku Senang Berakhlak Terpuji (Gaya Hidup Bersih, Rapi, dan Teratur)',
      'Ayo Zikir dan Doa Setelah Salat Fardu',
      'Keteladanan Nabi Ibrahim a.s. (Taat kepada Allah Swt.)',
    ],
  },
  'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)|Kelas 3': {
    '1': [
      'Asyiknya Belajar Surah Al-Alaq Ayat 1–5',
      'Ayo Mengenal Sifat Wajib, Mustahil, dan Jaiz Allah Swt.',
      'Perilaku Terpuji Adalah Kepribadianku (Berbakti kepada Orang Tua dan Guru)',
      'Aku Bangga Mampu Berpuasa Ramadan dengan Baik',
      'Aku Suka Belajar Sejarah Islam (Kisah Masa Kanak-Kanak Nabi Muhammad saw.)',
    ],
    '2': [
      'Belajar Hadis tentang Salat Berjamaah dan Ilmu',
      'Iman kepada Kitab-Kitab Allah Swt.',
      'Membiasakan Kalimat Tayyibah (Subhanallah, Masyaallah, Allahu Akbar)',
      'Mengenal Ketentuan Salat Rawatib',
      'Kisah Nabi Muhammad saw. Diangkat Menjadi Rasul',
    ],
  },
  'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)|Kelas 4': {
    '1': [
      'Mari Mengaji dan Mengkaji Q.S. Al-Hujurat Ayat 13 tentang Keragaman',
      'Teladan Mulia Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min)',
      'Indahnya Saling Menghargai dalam Keragaman',
      'Menyambut Usia Balig (Tanda-Tanda Balig Menurut Fikih & Biologi)',
      'Kisah Hijrah Nabi Muhammad saw. ke Madinah',
    ],
    '2': [
      'Mari Mengaji dan Mengkaji Q.S. At-Tin serta Hadis Silaturahmi',
      'Beriman kepada Rasul-Rasul Allah Swt.',
      'Aku Anak Saleh (Salam, Senang Menolong, dan Ciri-Ciri Munafik)',
      'Mengenal Salat Jumat, Salat Duha, dan Salat Tahajud',
      'Kisah Nabi Muhammad saw. Membangun Kota Madinah',
    ],
  },
  'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)|Kelas 5': {
    '1': [
      'Menyayangi Anak Yatim (Q.S. Al-Ma’un)',
      'Lebih Dekat dengan Nama-Nama Allah (Al-Qawiyyu, Al-Qayyum, Al-Muhyi, Al-Mumit, Al-Ba’is)',
      'Aku Anak Saleh (Indahnya Saling Menghargai & Khalifah di Bumi)',
      'Hidup Lapang dengan Berbagi (Zakat Fitrah, Infak, Sedekah, dan Hadiah)',
      'Meneladani Perjuangan Rasulullah saw. pada Peristiwa Fathu Makkah dan Haji Wada',
    ],
    '2': [
      'Hidup Damai dalam Kebersamaan (Q.S. Ali Imran Ayat 64 & Q.S. Al-Baqarah Ayat 256)',
      'Ketika Kehidupan Telah Berhenti (Iman kepada Hari Akhir)',
      'Senangnya Berteman (Persaudaraan dalam Islam / Ukhuwah)',
      'Ibadah Haji dan Kurban',
      'Meneladani Kisah Perjuangan Khulafaurasyidin (Abu Bakar dan Umar bin Khattab)',
    ],
  },
  'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)|Kelas 6': {
    '1': [
      'Belajar Al-Qur’an dan Hadis (Q.S. Ad-Duha dan Hadis Keutamaan Memberi)',
      'Allah Swt. Maha Segalanya (Al-Gaffar, Al-Afuww, Al-Wahid, As-Samad)',
      'Hidup Damai dengan Saling Memaafkan',
      'Hukum Halal dan Haram dalam Kehidupan Sehari-Hari',
      'Jasa Khulafaurasyidin untuk Dunia (Abu Bakar, Umar, Usman, Ali)',
    ],
    '2': [
      'Mengaji Q.S. Al-A’la dan Pentingnya Menjaga Lingkungan',
      'Mengimani Qada dan Qadar dengan Berikhtiar dan Tawakal',
      'Peduli Lingkungan sebagai Wujud Akhlak Mulia',
      'Mengamalkan Puasa Sunnah (Senin-Kamis, Arafah, Asyura)',
      'Meneladani Jasa Khalifah Usman bin Affan dan Ali bin Abi Talib',
    ],
  },
  'Bahasa Arab|Kelas 1': {
    '1': [
      'التَّعَارُفُ (At-Ta‘aruf / Perkenalan Diri)',
      'أُسْرَتِيْ (Usrati / Keluargaku)',
      'هِوَايَتِيْ (Hiwayati / Hobiku)',
    ],
    '2': [
      'بَيْتِيْ (Baiti / Rumahku)',
      'أَسْمَاءُ الْفَوَاكِهِ (Asma’ul Fawakih / Nama-Nama Buah)',
      'الأَلْوَانُ (Al-Alwan / Warna-Warna)',
    ],
  },
  'Bahasa Arab|Kelas 2': {
    '1': [
      'أَفْرَادُ الْمَدْرَسَةِ (Afradul Madrasah / Warga Madrasah)',
      'الأَدَوَاتُ الْمَدْرَسِيَّةُ (Al-Adawatul Madrasiyyah / Perlengkapan Sekolah)',
      'الزِّيُّ الْمَدْرَسِيُّ (Az-Ziyyul Madrasi / Seragam Sekolah)',
    ],
    '2': [
      'وَسَائِلُ الْمُوَاصَلَاتِ (Wasa’ilul Muwashalat / Alat Transportasi)',
      'أَثَاثُ الْمَنْزِلِ (Atsatsul Manzil / Perabot Rumah)',
      'الْمَنَاظِرُ الطَّبِيْعِيَّةُ (Al-Manadhirut Thabi‘iyyah / Pemandangan Alam)',
    ],
  },
  'Bahasa Arab|Kelas 3': {
    '1': [
      'الْمَوَادُّ الدِّرَاسِيَّةُ (Al-Mawaddud Dirasiyyah / Nama-Nama Pelajaran)',
      'أَسْمَاءُ الْحَيَوَانَاتِ (Asma’ul Hayawanat / Nama-Nama Hewan)',
      'الأَمْرَاضُ (Al-Amradh / Nama-Nama Penyakit dan Kesehatan)',
    ],
    '2': [
      'الرِّيَاضَةُ (Ar-Riyadhah / Olahraga)',
      'أَصْدِقَائِيْ (Ashdiqa’i / Teman-Temanku)',
      'الْحَدِيْقَةُ (Al-Hadiqah / Taman dan Kebun)',
    ],
  },
  'Bahasa Arab|Kelas 4': {
    '1': [
      'الْعُنْوَانُ (Al-‘Unwan / Alamat Tempat Tinggal)',
      'الْمِهْنَةُ (Al-Mihnah / Profesi dan Pekerjaan)',
      'آمَالِيْ (Amali / Cita-Citaku)',
    ],
    '2': [
      'أَفْرَادُ الأُسْرَةِ (Afradul Usrah / Anggota Keluarga)',
      'فِي الْبَيْتِ (Fil Bait / Aktivitas di Rumah)',
      'أُحِبُّ إِنْدُوْنِيْسِيَا (Uhibbu Indonesia / Aku Cinta Indonesia)',
    ],
  },
  'Bahasa Arab|Kelas 5': {
    '1': [
      'أَعْضَاءُ الْجِسْمِ (A‘dha’ul Jism / Anggota Tubuh)',
      'الْمِهْنَةُ وَالْعَمَلُ (Al-Mihnah wal ‘Amal / Profesi di Sekitar)',
      'حَدِيْقَةُ الْحَيَوَانَاتِ (Hadiqatul Hayawanat / Kebun Binatang)',
    ],
    '2': [
      'فِيْ غُرْفَةِ الإِسْتِقْبَالِ وَغُرْفَةِ الْمُذَاكَرَةِ (Ruang Tamu dan Ruang Belajar)',
      'فِي الْمَقْصَفِ (Fil Maqshaf / Di Kantin Madrasah)',
      'فِيْ مَكْتَبَةِ الْمَدْرَسَةِ (Fi Maktabatil Madrasah / Di Perpustakaan Madrasah)',
    ],
  },
  'Bahasa Arab|Kelas 6': {
    '1': [
      'السَّاعَةُ (As-Sa‘ah / Mengenal Jam dan Waktu)',
      'أُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ (Uhibbul Lughah al-‘Arabiyyah / Aku Cinta Bahasa Arab)',
      'أُحِبُّ الأَنْشِطَةَ (Uhibbul Ansyithah / Aktivitas Sehari-Hari)',
    ],
    '2': [
      'الْعُطْلَةُ (Al-‘Uthlah / Hari Libur)',
      'النُّزْهَةُ (An-Nuzhah / Rekreasi Bersama Keluarga)',
      'الْفِعْلُ الْمَاضِيْ وَالْمُضَارِعُ (Kalimat Fi‘il Madhi dan Mudhari‘ Sederhana)',
    ],
  },
};

export function isBahasaArabMapel(mapel?: string): boolean {
  return (mapel || '').toLowerCase().includes('bahasa arab');
}

export function getSuggestedTopics(mapel: string, kelas: string, semester: SemesterType): string[] {
  const key = `${mapel}|${kelas}`;
  if (TOPIK_REKOMENDASI[key]?.[semester]) {
    return TOPIK_REKOMENDASI[key][semester];
  }
  const fallbackMapel: Record<string, Record<SemesterType, string[]>> = {
    "Al-Qur'an Hadis": {
      '1': [
        `Membaca dan Menghafal Surah Pendek Pilihan (${kelas})`,
        `Memahami Hukum Tajwid Dasar & Makharijul Huruf (${kelas})`,
        `Mempelajari Hadis tentang Niat, Kebersihan, dan Birrul Walidain`,
      ],
      '2': [
        `Mengkaji Kandungan Surah Pilihan tentang Akhlak dan Ibadah (${kelas})`,
        `Memahami Hukum Bacaan Mad / Qalqalah / Idgham (${kelas})`,
        `Menghafal dan Mengamalkan Hadis tentang Menuntut Ilmu dan Silaturahmi`,
      ],
    },
    'Akidah Akhlak': {
      '1': [
        `Mengenal Kalimat Tayyibah dan Asmaulhusna (${kelas})`,
        `Beriman kepada Allah Swt., Malaikat, dan Kitab-Nya (${kelas})`,
        `Membiasakan Akhlak Terpuji dan Menghindari Akhlak Tercela`,
      ],
      '2': [
        `Meneladani Sifat Mulia Para Nabi dan Rasul Allah Swt. (${kelas})`,
        `Memahami Rukun Iman dan Hikmahnya dalam Kehidupan (${kelas})`,
        `Adab Pergaulan Islami terhadap Orang Tua, Guru, dan Teman`,
      ],
    },
    Fikih: {
      '1': [
        `Ketentuan Taharah (Bersuci dari Hadas dan Najis) (${kelas})`,
        `Tata Cara Pelaksanaan Salat Fardu dan Sunnah (${kelas})`,
        `Ketentuan Zakat, Infak, dan Sedekah dalam Islam`,
      ],
      '2': [
        `Ketentuan Ibadah Puasa Ramadan dan Puasa Sunnah (${kelas})`,
        `Tata Cara Salat Jamaah, Salat Jumat, dan Salat Id (${kelas})`,
        `Mengenal Makanan dan Minuman yang Halal serta Haram`,
      ],
    },
    'Sejarah Kebudayaan Islam (SKI)': {
      '1': [
        `Keteladanan Dakwah Nabi Muhammad saw. Periode Makkah (${kelas})`,
        `Peristiwa Hijrah Nabi Muhammad saw. dan Sahabat (${kelas})`,
        `Perjuangan Rasulullah saw. Membina Masyarakat Madinah`,
      ],
      '2': [
        `Kepribadian Agung Nabi Muhammad saw. sebagai Rahmatan lil Alamin (${kelas})`,
        `Peristiwa Fathu Makkah dan Wafatnya Rasulullah saw. (${kelas})`,
        `Keteladanan Kepemimpinan Khulafaurasyidin`,
      ],
    },
    'Bahasa Arab': {
      '1': [
        `Kosakata (Mufradat) dan Percakapan Dasar tentang Perkenalan & Madrasah (${kelas})`,
        `Mengenal Anggota Tubuh, Keluarga, dan Peralatan Belajar dalam Bahasa Arab`,
        `Menulis dan Membaca Kalimat Sederhana Berstruktur Mubtada’ Khabar`,
      ],
      '2': [
        `Kosakata dan Dialog Sederhana tentang Aktivitas Sehari-Hari (${kelas})`,
        `Mengenal Profesi, Hobi, dan Lingkungan Sekitar dalam Bahasa Arab`,
        `Latihan Menyusun Kalimat Tanya (Istifham) dan Jawab Sederhana`,
      ],
    },
  };

  if (fallbackMapel[mapel]?.[semester]) {
    return fallbackMapel[mapel][semester];
  }
  return TOPIK_REKOMENDASI['Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)|Kelas 4'][semester];
}

export function getDefaultTopicForSelection(mapel: string, kelas: string, semester: SemesterType): string {
  const topics = getSuggestedTopics(mapel, kelas, semester);
  return topics[0] || '';
}

export function getSuggestedCapaianPembelajaran(
  mapel: string,
  fase: 'Fase A' | 'Fase B' | 'Fase C',
  kelas: string,
  materiPokok?: string,
): string {
  const topicText = materiPokok ? ` pada topik "${materiPokok}"` : '';
  if (isBahasaArabMapel(mapel)) {
    if (fase === 'Fase A') {
      return `Murid mampu mendengarkan komponen bahasa seperti fonem, kata, dan ujaran sederhana, menirukan bunyi dan melafalkan kosakata (mufradat) serta ungkapan komunikatif dasar, membaca huruf/kata berharakat dengan tepat, serta menyalin dan merangkai huruf hijaiyah menjadi kata sederhana${topicText} sesuai kaidah Bahasa Arab MI (KMA 347/2022).`;
    }
    if (fase === 'Fase B') {
      return `Murid mampu memahami ide pokok dan informasi rinci dari teks lisan dan dialog (hiwar) sederhana, mempraktikkan percakapan (kalam) berstruktur isim isyarah dan dhamir munfashil, membaca nyaring teks qira’ah berharakat dengan intonasi tepat, serta menulis kalimat pendek dan merangkai kosakata${topicText} secara komunikatif dan santun.`;
    }
    return `Murid mampu menyimak dan merespons informasi dari wacana lisan berbahasa Arab, mengungkapkan gagasan secara lisan dalam dialog dan deskripsi sederhana berstruktur mubtada’-khabar atau fi‘il dasar, memahami isi bacaan (qira’ah) dengan tepat, serta menyusun paragraf pendek tertulis${topicText} sesuai kaidah Bahasa Arab MI.`;
  }

  return `Murid memahami konsep utama mata pelajaran ${mapel} (${fase} / ${kelas})${topicText}, membaca dan menghafalkan dalil atau lafaz terkait dengan tartil, serta membiasakan pengamalan nilai akhlak mulia dan ibadah dalam kehidupan sehari-hari di madrasah maupun di rumah.`;
}

export function parseModuleLines(raw: string | undefined, fallback: string[]): string[] {
  if (!raw || typeof raw !== 'string') return fallback;
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]\s+|[-•*]\s+)/, '').trim())
    .filter((line) => line.length > 0);
  return lines.length >= 2 ? lines : fallback;
}

export function getSuggestedTujuanPembelajaranList(
  mapel: string,
  kelas: string,
  materiPokok?: string,
  jenjang: JenjangType = 'MI',
): string[] {
  const topicLabel = (materiPokok || 'materi pembelajaran').trim();
  const lowMapel = (mapel || '').toLowerCase();
  const lowTopic = topicLabel.toLowerCase();

  if (
    !lowMapel.includes('bahasa arab') &&
    !lowMapel.includes('fikih') &&
    !lowMapel.includes('sejarah') &&
    !lowMapel.includes('ski') &&
    !lowMapel.includes('qur') &&
    !lowMapel.includes('hadis') &&
    !lowMapel.includes('akidah') &&
    lowTopic.includes('asmaulhusna') &&
    lowTopic.includes('al-malik')
  ) {
    return [
      'Murid dapat menjelaskan pengertian dan arti lima Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min) dengan tepat melalui diskusi kelompok.',
      'Murid dapat melafalkan dan menghafalkan lima Asmaulhusna beserta artinya secara tartil dengan makhraj yang benar.',
      'Murid dapat mengidentifikasi contoh perilaku meneladani sifat Al-Malik, Al-Aziz, Al-Quddus, As-Salam, dan Al-Mu’min di lingkungan sekolah dan rumah.',
      'Murid dapat merancang karya kreatif berupa kartu kaligrafi atau poster mini akhlak mulia Asmaulhusna secara berkelompok.',
      'Murid dapat membiasakan sikap tertib, menjaga kebersihan kelas, menjaga lisan, dan menciptakan rasa aman bagi teman sebaya.',
    ];
  }

  if (lowMapel.includes('bahasa arab')) {
    return [
      `Murid ${kelas} dapat menyimak (istima’) dan menirukan pelafalan kosakata (mufradat) berharakat tentang "${topicLabel}" dengan makhraj yang benar.`,
      `Murid ${kelas} dapat menghafalkan serta menyebutkan arti kosakata kunci Bahasa Arab terkait "${topicLabel}" secara tepat.`,
      `Murid ${kelas} dapat mempraktikkan percakapan (kalam/hiwar) sederhana berpasangan secara santun dan percaya diri.`,
      `Murid ${kelas} dapat membaca nyaring (qira’ah) kalimat pendek berbahasa Arab berharakat dengan intonasi yang tepat.`,
      `Murid ${kelas} dapat menyalin, melengkapi, dan merangkai kata/kalimat Bahasa Arab sederhana (kitabah) tentang "${topicLabel}".`,
    ];
  }

  if (lowMapel.includes('fikih')) {
    return [
      `Murid ${kelas} dapat menjelaskan pengertian, ketentuan dasar, dan hikmah syariat dari materi "${topicLabel}" dengan tepat.`,
      `Murid ${kelas} dapat membaca serta menghafalkan dalil naqli, niat, atau doa terkait "${topicLabel}" dengan lafaz yang fasih.`,
      `Murid ${kelas} dapat mengidentifikasi rukun, syarat sah, dan hal-hal yang membatalkan dalam ketentuan "${topicLabel}".`,
      `Murid ${kelas} dapat mempraktikkan tata cara pelaksanaan "${topicLabel}" secara runtut dan benar melalui simulasi terbimbing.`,
      `Murid ${kelas} dapat membiasakan pengamalan ibadah atau ketentuan fikih terkait "${topicLabel}" dengan tertib di ${jenjang} dan di rumah.`,
    ];
  }

  if (lowMapel.includes('qur') || lowMapel.includes('hadis')) {
    return [
      `Murid ${kelas} dapat melafalkan ayat Al-Qur’an atau hadis pada materi "${topicLabel}" secara tartil sesuai makharijul huruf.`,
      `Murid ${kelas} dapat mengidentifikasi hukum bacaan ilmu tajwid dan arti kosakata (mufradat) kunci dalam materi "${topicLabel}".`,
      `Murid ${kelas} dapat menghafalkan teks ayat/hadis beserta terjemahannya terkait "${topicLabel}" dengan lancar.`,
      `Murid ${kelas} dapat menjelaskan pesan pokok dan isi kandungan materi "${topicLabel}" melalui diskusi kelompok.`,
      `Murid ${kelas} dapat mengamalkan nilai-nilai ajaran Al-Qur’an dan hadis dari materi "${topicLabel}" dalam perilaku sehari-hari.`,
    ];
  }

  if (lowMapel.includes('akidah')) {
    return [
      `Murid ${kelas} dapat menjelaskan konsep dasar keimanan, kalimat tayyibah, atau akhlak pada materi "${topicLabel}" dengan benar.`,
      `Murid ${kelas} dapat membaca dan menghafalkan dalil naqli atau lafaz tayyibah terkait "${topicLabel}" dengan fasih.`,
      `Murid ${kelas} dapat membedakan contoh akhlak terpuji (mahmudah) dan akhlak tercela (mazmumah) sesuai konteks "${topicLabel}".`,
      `Murid ${kelas} dapat membuat peta konsep atau karya poster ajakan kebaikan bertema "${topicLabel}" secara kreatif.`,
      `Murid ${kelas} dapat membiasakan akhlakul karimah dan penghayatan nilai tauhid dari "${topicLabel}" di ${jenjang} dan rumah.`,
    ];
  }

  if (lowMapel.includes('sejarah') || lowMapel.includes('ski')) {
    return [
      `Murid ${kelas} dapat menjelaskan latar belakang, tokoh utama, dan tempat terjadinya peristiwa pada materi "${topicLabel}".`,
      `Murid ${kelas} dapat mengurutkan kronologi peristiwa sejarah Islam pada topik "${topicLabel}" secara runtut.`,
      `Murid ${kelas} dapat menganalisis strategi dakwah, perjuangan, dan keteladanan tokoh dalam materi "${topicLabel}".`,
      `Murid ${kelas} dapat menceritakan kembali kisah atau membuat lini masa/peta konsep "${topicLabel}" bersama kelompok.`,
      `Murid ${kelas} dapat memetik ibrah (hikmah sejarah) dari materi "${topicLabel}" untuk diterapkan dalam kehidupan masa kini.`,
    ];
  }

  return [
    `Murid ${kelas} dapat menjelaskan pengertian dan makna pokok materi "${topicLabel}" pada mata pelajaran ${mapel} dengan tepat.`,
    `Murid ${kelas} dapat membaca, menghafalkan, serta memahami pesan dalil atau konsep utama terkait "${topicLabel}".`,
    `Murid ${kelas} dapat mengidentifikasi contoh sikap dan penerapan nyata materi "${topicLabel}" di ${jenjang} dan di rumah.`,
    `Murid ${kelas} dapat bekerja sama secara aktif dalam diskusi kelompok untuk memecahkan studi kasus kontekstual sesuai materi.`,
    `Murid ${kelas} dapat mempraktikkan pembiasaan nilai keteladanan dari materi "${topicLabel}" secara konsisten dalam keseharian.`,
  ];
}

export function getSuggestedTujuanPembelajaran(
  mapel: string,
  kelas: string,
  materiPokok?: string,
  jenjang: JenjangType = 'MI',
): string {
  return getSuggestedTujuanPembelajaranList(mapel, kelas, materiPokok, jenjang).join('\n');
}

export function getSuggestedAtpList(
  mapel: string,
  fase: 'Fase A' | 'Fase B' | 'Fase C',
  kelas: string,
  semester: SemesterType,
  pertemuanCount: PertemuanCount,
  materiPokok?: string,
): string[] {
  const topicLabel = (materiPokok || 'materi pembelajaran').trim();
  const semText = semester === '1' ? 'Ganjil' : 'Genap';
  const lowMapel = (mapel || '').toLowerCase();

  let stages: string[];

  if (lowMapel.includes('bahasa arab')) {
    stages = [
      `Tahap 1 (Pertemuan 1 — Istima’ & Mufradat): Murid menyimak bunyi ujaran, menirukan pelafalan, dan mengenal kosakata inti berharakat tentang "${topicLabel}" (${fase} / ${kelas} Sem ${semText}).`,
      `Tahap 2 (Pertemuan 1 — Pemahaman Makna): Murid menghafalkan mufradat dasar dan menyalin lafaz Arab berharakat dengan tepat.`,
      `Tahap 3 (Pertemuan 2 — Kalam / Hiwar): Murid mempraktikkan dialog pendek (hiwar) sederhana berpasangan sesuai konteks "${topicLabel}".`,
      `Tahap 4 (Pertemuan 2 — Qira’ah & Kitabah): Murid membaca nyaring teks qira’ah berharakat, menyusun kalimat tarkib dasar, dan menuntaskan asesmen formatif.`,
      `Tahap 5 (Pertemuan 3 — Penguatan Tarkib): Murid menyusun kalimat dan proyek kartu kamus mini Bahasa Arab secara berkelompok.`,
      `Tahap 6 (Pertemuan 3 — Evaluasi Sumatif): Murid merefleksikan keterampilan berbahasa Arab serta menyelesaikan evaluasi sumatif akhir.`,
    ];
  } else if (lowMapel.includes('fikih')) {
    stages = [
      `Tahap 1 (Pertemuan 1 — Konsep & Dalil Fikih): Murid memahami pengertian, dasar hukum, serta dalil/niat utama pada materi "${topicLabel}" (${fase} / ${kelas} Sem ${semText}).`,
      `Tahap 2 (Pertemuan 1 — Rukun & Syarat): Murid mengidentifikasi rukun, syarat sah, dan ketentuan pokok "${topicLabel}" melalui telaah kasus.`,
      `Tahap 3 (Pertemuan 2 — Simulasi Praktik Ibadah): Murid mempraktikkan tata cara pelaksanaan "${topicLabel}" langkah demi langkah secara terbimbing.`,
      `Tahap 4 (Pertemuan 2 — Unjuk Kerja & Pembiasaan): Murid menunjukkan keterampilan praktik dengan benar serta menyusun komitmen pembiasaan ibadah.`,
      `Tahap 5 (Pertemuan 3 — Pendalaman Kasus Fikih): Murid menganalisis kekeliruan umum dalam praktik dan merumuskan solusi sesuai kaidah fikih.`,
      `Tahap 6 (Pertemuan 3 — Evaluasi Sumatif): Murid menuntaskan uji praktik dan tes sumatif ketercapaian materi "${topicLabel}".`,
    ];
  } else if (lowMapel.includes('qur') || lowMapel.includes('hadis')) {
    stages = [
      `Tahap 1 (Pertemuan 1 — Bacaan Tartil): Murid menyimak dan melafalkan ayat/hadis materi "${topicLabel}" sesuai makharijul huruf (${fase} / ${kelas} Sem ${semText}).`,
      `Tahap 2 (Pertemuan 1 — Tajwid & Mufradat): Murid mengidentifikasi hukum tajwid dan arti kata kunci dalam bacaan.`,
      `Tahap 3 (Pertemuan 2 — Hafalan & Isi Kandungan): Murid menghafalkan ayat/hadis serta menelaah isi kandungan pesan utamanya.`,
      `Tahap 4 (Pertemuan 2 — Pengamalan & Refleksi): Murid mengaitkan pesan ayat/hadis dengan perilaku terpuji di sekolah dan rumah.`,
      `Tahap 5 (Pertemuan 3 — Proyek Kaligrafi & Murajaah): Murid menyempurnakan hafalan, menyalin ayat/hadis secara rapi, dan mempresentasikan karya.`,
      `Tahap 6 (Pertemuan 3 — Evaluasi Sumatif): Murid menyelesaikan asesmen bacaan, pemahaman kandungan, dan tes tertulis akhir.`,
    ];
  } else if (lowMapel.includes('akidah')) {
    stages = [
      `Tahap 1 (Pertemuan 1 — Pemahaman Konsep & Dalil): Murid mengenal konsep akidah/akhlak dan melafalkan dalil atau kalimat tayyibah "${topicLabel}" (${fase} / ${kelas} Sem ${semText}).`,
      `Tahap 2 (Pertemuan 1 — Penghayatan Nilai): Murid mengidentifikasi makna inti serta hikmah keimanan dari materi "${topicLabel}".`,
      `Tahap 3 (Pertemuan 2 — Studi Kasus Adab): Murid membedakan perilaku terpuji dan tercela serta menyusun karya poster/kaligrafi akhlak.`,
      `Tahap 4 (Pertemuan 2 — Pembiasaan Nyata): Murid mempraktikkan keteladanan akhlakul karimah dalam interaksi kelas dan komitmen harian.`,
      `Tahap 5 (Pertemuan 3 — Simulasi Peran): Murid mendemonstrasikan simulasi peran adab Islami dan saling memberi umpan balik.`,
      `Tahap 6 (Pertemuan 3 — Evaluasi Sumatif): Murid merefleksikan pengamalan akhlak dan menuntaskan asesmen sumatif.`,
    ];
  } else if (lowMapel.includes('sejarah') || lowMapel.includes('ski')) {
    stages = [
      `Tahap 1 (Pertemuan 1 — Latar & Tokoh Sejarah): Murid mengenal latar belakang, waktu, tempat, dan tokoh utama dalam peristiwa "${topicLabel}" (${fase} / ${kelas} Sem ${semText}).`,
      `Tahap 2 (Pertemuan 1 — Urutan Kronologi): Murid menyusun kronologi peristiwa sejarah secara runtut melalui diskusi kelompok.`,
      `Tahap 3 (Pertemuan 2 — Strategi & Peta Konsep): Murid menganalisis perjuangan dan keteladanan tokoh lalu membuat peta konsep sejarah.`,
      `Tahap 4 (Pertemuan 2 — Cerita Ulang & Ibrah): Murid menceritakan ulang peristiwa sejarah serta merumuskan hikmah (ibrah) untuk masa kini.`,
      `Tahap 5 (Pertemuan 3 — Presentasi Lini Masa): Murid mempresentasikan proyek lini masa dan mendiskusikan penerapan sikap teladan di sekolah.`,
      `Tahap 6 (Pertemuan 3 — Evaluasi Sumatif): Murid merefleksikan keteladanan sejarah Islam dan menyelesaikan asesmen sumatif.`,
    ];
  } else {
    stages = [
      `Tahap 1 (Pertemuan 1 — Pemahaman Konsep & Dalil): Murid mengenal konsep pokok, arti istilah, dan dalil utama materi "${topicLabel}" (${fase} / ${kelas} Sem ${semText}).`,
      `Tahap 2 (Pertemuan 1 — Eksplorasi & Pelafalan): Murid berlatih melafalkan bacaan inti dan memetakan contoh sikap terkait "${topicLabel}".`,
      `Tahap 3 (Pertemuan 2 — Aplikasi & Karya Kreatif): Murid menganalisis studi kasus nyata serta membuat karya/praktik penerapan "${topicLabel}".`,
      `Tahap 4 (Pertemuan 2 — Pembiasaan & Refleksi): Murid mempresentasikan hasil karya dan menyusun komitmen pembiasaan harian.`,
      `Tahap 5 (Pertemuan 3 — Pendalaman & Simulasi): Murid mendemonstrasikan simulasi peran atau penguatan konsep kontekstual di kelas.`,
      `Tahap 6 (Pertemuan 3 — Evaluasi Sumatif): Murid merefleksikan pencapaian belajar dan menyelesaikan asesmen sumatif akhir.`,
    ];
  }

  if (pertemuanCount === 1) {
    return [
      stages[0].replace(/^Tahap \d+ \(Pertemuan 1 — /, 'Tahap 1 (Pertemuan 1 — Awal: '),
      stages[2].replace(/^Tahap \d+ \(Pertemuan 2 — /, 'Tahap 2 (Pertemuan 1 — Inti: '),
      stages[3].replace(/^Tahap \d+ \(Pertemuan 2 — /, 'Tahap 3 (Pertemuan 1 — Penutup: '),
    ];
  }
  if (pertemuanCount === 2) {
    return stages.slice(0, 4);
  }
  return stages;
}

export function getSuggestedAlurTujuanPembelajaran(
  mapel: string,
  fase: 'Fase A' | 'Fase B' | 'Fase C',
  kelas: string,
  semester: SemesterType,
  pertemuanCount: PertemuanCount,
  materiPokok?: string,
): string {
  return getSuggestedAtpList(mapel, fase, kelas, semester, pertemuanCount, materiPokok).join('\n');
}

export type SubjectProfileKey =
  | 'bahasa-arab'
  | 'fikih'
  | 'quran-hadis'
  | 'akidah-akhlak'
  | 'ski'
  | 'pai';

export interface SubjectProfile {
  key: SubjectProfileKey;
  sidebarLampiran3Label: string;
  lampiran3Heading: string;
  lampiran3ChecklistTitle: string;
  lampiran6Heading: string;
  lampiran6DalilBoxLabel: string;
  lampiran6KonsepHeading: string;
  lampiran6ImplementasiHeading: string;
  mediaTab1Label: string;
  mediaTabImplementasiLabel: string;
  lkpdGroupPlaceholder: string;
}

export function getSubjectProfile(mapel?: string): SubjectProfile {
  const m = (mapel || '').toLowerCase();
  if (m.includes('bahasa arab')) {
    return {
      key: 'bahasa-arab',
      sidebarLampiran3Label: '3. Formatif & Praktik Arab',
      lampiran3Heading: 'Lampiran 3. Asesmen Formatif & Praktik Kebahasaan (Istima’, Kalam, Qira’ah, Kitabah)',
      lampiran3ChecklistTitle: 'Daftar Cek Kemajuan Praktik Berbahasa Arab & Hafalan Mufradat Murid',
      lampiran6Heading: 'Lampiran 6. Materi Pembelajaran Lengkap, Teks Hiwar/Qira’ah, Mufradat & Tarkib',
      lampiran6DalilBoxLabel: 'Teks Hiwar / Qira’ah Utama',
      lampiran6KonsepHeading: 'B. Mufradat Kunci & Kaidah Bahasa (Tarkib)',
      lampiran6ImplementasiHeading: 'C. Pembiasaan Berbahasa Arab & Adab Islami',
      mediaTab1Label: '1. Hiwar / Qira’ah & Mufradat',
      mediaTabImplementasiLabel: 'Pembiasaan Bahasa',
      lkpdGroupPlaceholder: 'Contoh: Kelompok Al-‘Arabiyyah',
    };
  }
  if (m.includes('fikih')) {
    return {
      key: 'fikih',
      sidebarLampiran3Label: '3. Formatif & Praktik Ibadah',
      lampiran3Heading: 'Lampiran 3. Asesmen Formatif & Rubrik Praktik Ibadah (Fikih)',
      lampiran3ChecklistTitle: 'Daftar Cek Kemajuan Praktik Ibadah & Hafalan Doa/Niat Murid',
      lampiran6Heading: 'Lampiran 6. Materi Pembelajaran Lengkap, Dalil, Rukun & Praktik Fikih',
      lampiran6DalilBoxLabel: 'Dalil Naqli Hukum Fikih',
      lampiran6KonsepHeading: 'B. Rukun, Syarat & Kaidah Fikih',
      lampiran6ImplementasiHeading: 'C. Pembiasaan Ibadah & Muamalah Sehari-Hari',
      mediaTab1Label: '1. Dalil & Kaidah Fikih',
      mediaTabImplementasiLabel: 'Pembiasaan Ibadah',
      lkpdGroupPlaceholder: 'Contoh: Kelompok Asy-Syafi‘i',
    };
  }
  if (m.includes('sejarah') || m.includes('ski')) {
    return {
      key: 'ski',
      sidebarLampiran3Label: '3. Formatif & Presentasi SKI',
      lampiran3Heading: 'Lampiran 3. Asesmen Formatif & Rubrik Presentasi Sejarah Islam',
      lampiran3ChecklistTitle: 'Daftar Cek Kemajuan Cerita Ulang & Peta Konsep Sejarah Murid',
      lampiran6Heading: 'Lampiran 6. Materi Pembelajaran Lengkap, Kronologi, Ibrah & Keteladanan',
      lampiran6DalilBoxLabel: 'Dalil / Riwayat Sejarah Utama',
      lampiran6KonsepHeading: 'B. Kronologi Peristiwa & Konsep Kunci Sejarah',
      lampiran6ImplementasiHeading: 'C. Ibrah & Keteladanan Tokoh Islam',
      mediaTab1Label: '1. Riwayat & Kronologi SKI',
      mediaTabImplementasiLabel: 'Ibrah & Keteladanan',
      lkpdGroupPlaceholder: 'Contoh: Kelompok Al-Madinah',
    };
  }
  if (m.includes('akidah')) {
    return {
      key: 'akidah-akhlak',
      sidebarLampiran3Label: '3. Formatif & Akhlak Mulia',
      lampiran3Heading: 'Lampiran 3. Asesmen Formatif & Rubrik Penghayatan Akidah-Akhlak',
      lampiran3ChecklistTitle: 'Daftar Cek Kemajuan Hafalan Dalil, Kalimat Tayyibah & Adab Murid',
      lampiran6Heading: 'Lampiran 6. Materi Pembelajaran Lengkap, Dalil, Konsep Akidah & Adab',
      lampiran6DalilBoxLabel: 'Dalil Naqli Akidah & Akhlak',
      lampiran6KonsepHeading: 'B. Konsep Kunci Akidah & Kaidah Pelafalan',
      lampiran6ImplementasiHeading: 'C. Pembiasaan Akhlakul Karimah Sehari-Hari',
      mediaTab1Label: '1. Dalil & Konsep Akidah',
      mediaTabImplementasiLabel: 'Implementasi Adab',
      lkpdGroupPlaceholder: 'Contoh: Kelompok Al-Karim',
    };
  }
  if (m.includes('qur') || m.includes('hadis')) {
    return {
      key: 'quran-hadis',
      sidebarLampiran3Label: '3. Formatif & Tajwid',
      lampiran3Heading: 'Lampiran 3. Asesmen Formatif & Rubrik Tartil / Tajwid Al-Qur’an Hadis',
      lampiran3ChecklistTitle: 'Daftar Cek Kemajuan Bacaan Tartil, Tajwid & Hafalan Murid',
      lampiran6Heading: 'Lampiran 6. Materi Pembelajaran Lengkap, Ayat/Hadis, Tajwid & Pengamalan',
      lampiran6DalilBoxLabel: 'Teks Ayat / Hadis Utama',
      lampiran6KonsepHeading: 'B. Kaidah Ilmu Tajwid & Mufradat Ayat',
      lampiran6ImplementasiHeading: 'C. Pengamalan Kandungan Ayat/Hadis Sehari-Hari',
      mediaTab1Label: '1. Ayat/Hadis & Tajwid',
      mediaTabImplementasiLabel: 'Pengamalan Ayat/Hadis',
      lkpdGroupPlaceholder: 'Contoh: Kelompok Al-Fatihah',
    };
  }
  return {
    key: 'pai',
    sidebarLampiran3Label: '3. Asesmen Formatif & Praktik',
    lampiran3Heading: 'Lampiran 3. Asesmen Formatif & Rubrik Praktik / Membaca',
    lampiran3ChecklistTitle: 'Daftar Cek Kemajuan Praktik & Hafalan Murid',
    lampiran6Heading: 'Lampiran 6. Materi Pembelajaran Lengkap, Dalil, Tajwid & Implementasi',
    lampiran6DalilBoxLabel: 'Dalil Naqli',
    lampiran6KonsepHeading: 'B. Kaidah Tajwid / Konsep Kunci',
    lampiran6ImplementasiHeading: 'C. Implementasi Akhlak Sehari-Hari',
    mediaTab1Label: '1. Dalil & Konsep Kunci',
    mediaTabImplementasiLabel: 'Implementasi Sikap',
    lkpdGroupPlaceholder: 'Contoh: Kelompok Al-Ikhlas',
  };
}

export function buildAutoKktpFromModule(
  input: ModuleFormInput,
  content: GeneratedModuleContent,
): NonNullable<GeneratedModuleContent['kktp']> {
  const tpList =
    content.desainPembelajaran.tujuanPembelajaran.length > 0
      ? content.desainPembelajaran.tujuanPembelajaran
      : input.tujuanPembelajaran
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
  const effectiveTpList = tpList.length > 0 ? tpList : [input.materiPokok];

  const normalizeTp = (s: string) =>
    s
      .replace(/^\d+[\.\)]\s*/, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const baseMapelName = input.mapel.split('(')[0].trim().toLowerCase();
  const matchesActiveMapel = content.kktp
    ? content.kktp.mapel
      ? content.kktp.mapel === input.mapel
      : content.kktp.deskripsiKriteriaUmum.includes(input.mapel) ||
        (baseMapelName.length > 0 && content.kktp.deskripsiKriteriaUmum.toLowerCase().includes(baseMapelName))
    : false;

  if (
    content.kktp &&
    content.kktp.materiPokok === input.materiPokok &&
    matchesActiveMapel &&
    content.kktp.daftarKktp.length === effectiveTpList.length &&
    content.kktp.daftarKktp.every((row, idx) => normalizeTp(row.tujuanPembelajaran) === normalizeTp(effectiveTpList[idx]))
  ) {
    return content.kktp;
  }

  const profile = getSubjectProfile(input.mapel);
  const cakapFollowUp =
    profile.key === 'bahasa-arab'
      ? 'Tidak perlu remedial; diberikan penguatan latihan percakapan (hiwar), pelafalan mufradat, dan menulis Arab mandiri.'
      : profile.key === 'fikih'
        ? 'Tidak perlu remedial; diberikan penguatan pembiasaan praktik ibadah sesuai tuntunan fikih secara mandiri.'
        : 'Tidak perlu remedial; diberikan penguatan pembiasaan akhlak mulia dan latihan mandiri.';
  const mahirFollowUp =
    profile.key === 'bahasa-arab'
      ? 'Diberikan program pengayaan (hafalan mufradat tambahan, penyusunan dialog kreatif, atau tutor sebaya).'
      : profile.key === 'ski'
        ? 'Diberikan program pengayaan (merangkum kisah sahabat/ulama teladan, peta konsep lanjutan, atau tutor sebaya).'
        : 'Diberikan program pengayaan (hafalan dalil lanjutan, proyek karya kreatif, atau tutor sebaya).';
  const mahirRowDesc =
    profile.key === 'bahasa-arab'
      ? 'Mampu menguasai mufradat dan struktur kalimat secara mendalam, menggunakannya dalam dialog nyata, serta membimbing teman sebaya.'
      : 'Mampu menguasai materi secara mendalam, mengaitkannya dengan dalil/kehidupan nyata, serta membimbing teman sebaya.';

  return {
    mapel: input.mapel,
    materiPokok: input.materiPokok,
    kkmAtauBatasTuntas: 75,
    deskripsiKriteriaUmum: `Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) disusun otomatis mengacu pada Capaian Pembelajaran ${input.mapel} ${input.fase} (${input.kelas} Semester ${input.semester}) materi "${input.materiPokok}". Murid dinyatakan mencapai ketuntasan minimal apabila memenuhi kategori Cakap (skor 75–85) pada seluruh indikator tujuan pembelajaran.`,
    daftarKktp: effectiveTpList.map((tp, idx) => ({
      no: idx + 1,
      tujuanPembelajaran: tp,
      indikatorKetercapaian: `Murid mampu memahami, menjelaskan, dan mempraktikkan kompetensi: ${tp.replace(/^Murid\s+(dapat|mampu)\s+/i, '')}`,
      baruBerkembang: 'Belum mampu menjelaskan konsep dasar dan masih memerlukan bimbingan penuh guru dalam praktik maupun latihan.',
      layak: 'Mampu menjelaskan sebagian konsep dengan benar namun masih memerlukan sesekali arahan atau contoh konkret.',
      cakap: 'Mampu memahami konsep dengan tepat, menyelesaikan tugas secara mandiri, serta menunjukkan sikap sesuai materi.',
      mahir: mahirRowDesc,
    })),
    intervalNilai: [
      {
        rentang: '0 – 40%',
        predikat: 'Baru Berkembang (Perlu Bimbingan)',
        keterangan: 'Belum mencapai ketuntasan pada sebagian besar indikator pembelajaran.',
        tindakLanjut: 'Wajib mengikuti program remedial terstruktur dari awal materi dengan pendampingan individual guru.',
      },
      {
        rentang: '41 – 74%',
        predikat: 'Layak (Cukup / Hampir Tuntas)',
        keterangan: 'Belum mencapai ketuntasan pada beberapa indikator tertentu.',
        tindakLanjut: 'Remedial terbimbing khusus pada bagian tujuan pembelajaran atau latihan yang belum dikuasai.',
      },
      {
        rentang: '75 – 85%',
        predikat: 'Cakap (Tuntas)',
        keterangan: 'Sudah mencapai seluruh Kriteria Ketercapaian Tujuan Pembelajaran dengan baik.',
        tindakLanjut: cakapFollowUp,
      },
      {
        rentang: '86 – 100%',
        predikat: 'Mahir (Sangat Baik / Melampaui)',
        keterangan: 'Melampaui seluruh kriteria ketercapaian dan mampu mempraktikkannya dengan teladan.',
        tindakLanjut: mahirFollowUp,
      },
    ],
  };
}

export function sanitizePertemuanCount(raw: unknown): PertemuanCount {
  const num = Number(raw);
  if (num === 1 || num === 2 || num === 3) return num;
  return 2;
}

export function getSuggestedAlokasi(pertemuan: PertemuanCount, _kelas?: string): string {
  const jpPerMeeting = 2;
  const totalJp = jpPerMeeting * pertemuan;
  const totalMenit = totalJp * 35;
  return `${totalJp} JP × 35 Menit = ${totalMenit} Menit (${pertemuan}x Pertemuan)`;
}

export function normalizeAlokasiDisplay(
  alokasiWaktu: string | undefined,
  pertemuanCount: PertemuanCount,
  kelas: string,
): string {
  const count = sanitizePertemuanCount(pertemuanCount);
  let candidate = (alokasiWaktu || '').trim();
  if (!candidate) {
    return getSuggestedAlokasi(count, kelas);
  }

  // Normalize bare "4 JP × 35 Menit = 140 Menit" (without meeting suffix) first
  const bareAutoMatch = candidate.match(/^(\d+)\s*JP\s*[×x]\s*35\s*Menit\s*=\s*\d+\s*Menit$/i);
  if (bareAutoMatch) {
    return getSuggestedAlokasi(count, kelas);
  }

  // Normalize "(Pertemuan ...)" suffix into "(Nx Pertemuan)"
  const rangeMatch = candidate.match(/\(Pertemuan\s*(?:Ke-?)?\s*(\d+)(?:\s*[–-]\s*(\d+))?\)/i);
  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = rangeMatch[2] ? Number(rangeMatch[2]) : start;
    if (start !== 1 || end !== count || /^(\d+)\s*JP\s*[×x]\s*35\s*Menit/i.test(candidate)) {
      candidate = candidate.replace(
        /\(Pertemuan\s*(?:Ke-?)?\s*\d+(?:\s*[–-]\s*\d+)?\)/i,
        `(${count}x Pertemuan)`,
      );
    }
  }

  // Detect standard auto-generated alokasi format (e.g. "2 JP × 35 Menit = 70 Menit (1x Pertemuan)")
  const autoMatch = candidate.match(
    /^(\d+)\s*JP\s*[×x]\s*35\s*Menit\s*=\s*\d+\s*Menit\s*\((\d+)x\s*Pertemuan\)$/i,
  );
  if (autoMatch) {
    const existingJp = Number(autoMatch[1]);
    const existingCount = Number(autoMatch[2]);
    if (existingCount !== count || existingJp !== 2 * count) {
      return getSuggestedAlokasi(count, kelas);
    }
    return candidate;
  }

  // Replace stale "(1x Pertemuan)" indicators if they conflict with count
  const nxMatch = candidate.match(/\((\d+)\s*x\s*Pertemuan\)/i);
  if (nxMatch) {
    const mentioned = Number(nxMatch[1]);
    if (mentioned !== count) {
      return candidate.replace(/\(\d+\s*x\s*Pertemuan\)/i, `(${count}x Pertemuan)`);
    }
    return candidate;
  }

  if (candidate.toLowerCase().includes('pertemuan')) {
    return candidate;
  }
  return `${candidate} (${count}x Pertemuan)`;
}

export function syncAtpListForPertemuan(
  atpList: string[] | undefined,
  input: ModuleFormInput,
): string[] {
  const count = sanitizePertemuanCount(input.pertemuanCount);
  const suggested = getSuggestedAtpList(
    input.mapel,
    input.fase,
    input.kelas,
    input.semester,
    count,
    input.materiPokok,
  );
  const cleaned = (atpList || []).map((s) => s.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    return suggested;
  }

  const mentionsMeeting = (text: string, n: number) =>
    new RegExp(`\\bPertemuan(?:\\s+Ke-?)?\\s*${n}\\b`, 'i').test(text);

  const hasOutOfRangeMeeting = cleaned.some(
    (line) => (count < 2 && mentionsMeeting(line, 2)) || (count < 3 && mentionsMeeting(line, 3)),
  );
  const missingSecondMeeting = count >= 2 && cleaned.every((l) => !mentionsMeeting(l, 2));
  const missingThirdMeeting = count === 3 && cleaned.every((l) => !mentionsMeeting(l, 3));

  if (!hasOutOfRangeMeeting && !missingSecondMeeting && !missingThirdMeeting) {
    return cleaned;
  }

  // Keep valid items for meetings <= count when shrinking, otherwise use suggested stages
  if (hasOutOfRangeMeeting) {
    const validKept = cleaned.filter(
      (line) => !(count < 2 && mentionsMeeting(line, 2)) && !(count < 3 && mentionsMeeting(line, 3)),
    );
    if (count === 1 && validKept.length >= 3) {
      return validKept;
    }
    if (count === 2 && validKept.length >= 4 && validKept.some((l) => mentionsMeeting(l, 2))) {
      return validKept;
    }
    return suggested;
  }

  // Expanding from fewer meetings -> append suggested stages for newly added meetings
  const extraStages = suggested.filter((line) => {
    if (missingSecondMeeting && mentionsMeeting(line, 2)) return true;
    if (missingThirdMeeting && mentionsMeeting(line, 3)) return true;
    return false;
  });

  if (extraStages.length > 0) {
    const baseKept =
      count >= 2
        ? cleaned.map((line) =>
            line
              .replace(/\(Pertemuan 1 — Awal:\s*/i, '(Pertemuan 1 — ')
              .replace(/\(Pertemuan 1 — Inti:\s*/i, '(Pertemuan 1 — ')
              .replace(/\(Pertemuan 1 — Penutup:\s*/i, '(Pertemuan 1 — '),
          )
        : cleaned;
    const combined = [...baseKept, ...extraStages];
    return combined.map((line, idx) =>
      /^Tahap\s+\d+\b/i.test(line) ? line.replace(/^Tahap\s+\d+\b/i, `Tahap ${idx + 1}`) : line,
    );
  }

  return suggested;
}

export function createDefaultModuleInput(teacherName = '', schoolName = '', teacherNip = ''): ModuleFormInput {
  const resolvedSchool = schoolName || 'MIS Nurul Ulum';
  const inferredJenjang: JenjangType = /\b(SD|SDN|SDS|SDIT)\b/i.test(resolvedSchool) ? 'SD' : 'MI';
  const defaultMapel = 'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)';
  const defaultTopic = 'Teladan Mulia Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min)';
  return {
    jenjang: inferredJenjang,
    mapel: defaultMapel,
    fase: 'Fase B',
    kelas: 'Kelas 4',
    semester: '1',
    pertemuanCount: 2,
    alokasiWaktu: getSuggestedAlokasi(2, 'Kelas 4'),
    tahunPelajaran: '2026/2027',
    schoolName: resolvedSchool,
    teacherName: teacherName || 'Yahya, S.Pd.I',
    teacherNip: teacherNip || 'NIP. 19870817 202421 1 028',
    headmasterName: 'Kepala Sekolah / Madrasah',
    headmasterNip: 'NIP. 19750101 200003 1 001',
    kotaTanggal: 'Ciomas, 15 Desember 2026',
    materiPokok: defaultTopic,
    capaianPembelajaran:
      'Murid memahami beberapa asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min), membaca dan menghafalkan artinya dengan baik, serta membiasakan perilaku menjaga kebersihan, kemandirian, kedamaian, dan saling menghormati dalam kehidupan sehari-hari.',
    tujuanPembelajaran: getSuggestedTujuanPembelajaran(defaultMapel, 'Kelas 4', defaultTopic, inferredJenjang),
    alurTujuanPembelajaran: getSuggestedAlurTujuanPembelajaran(
      defaultMapel,
      'Fase B',
      'Kelas 4',
      '1',
      2,
      defaultTopic,
    ),
    modelPembelajaran: 'Problem Based Learning (PBL) & Deep Learning',
    profilPancasila: [
      'Keimanan dan Ketakwaan terhadap Tuhan YME',
      'Kewargaan',
      'Penalaran Kritis',
      'Kreativitas',
      'Kolaborasi',
      'Kemandirian',
      'Kesehatan',
      'Komunikasi',
    ],
    profilRahmatan: [
      'Berkeadaban (Ta’addub)',
      'Keteladanan (Qudwah)',
      'Toleransi (Tasamuh)',
    ],
    catatanTambahan: '',
  };
}

export const STANDARD_PENDAHULUAN_STEPS: string[] = [
  'Guru memasuki kelas dan mengucapkan salam.',
  'Guru menyapa peserta didik dan menanyakan kabar.',
  'Guru mengajak peserta didik berdoa sebelum pembelajaran.',
  'Guru memeriksa kehadiran dan kesiapan belajar peserta didik.',
  'Guru mengondisikan kelas agar siap mengikuti pembelajaran.',
  'Guru melakukan apersepsi dengan bertanya tentang pengalaman peserta didik dalam berkata jujur.',
  'Guru menyampaikan materi yang akan dipelajari, yaitu meneladani sifat shiddiq Rasulullah saw.',
  'Guru menyampaikan tujuan pembelajaran dan kegiatan yang akan dilaksanakan.',
];

export const DEFAULT_SD_MI_MODULE_CONTENT: GeneratedModuleContent = {
  desainPembelajaran: {
    tujuanPembelajaran: [
      'Murid dapat menjelaskan pengertian dan arti lima Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min) dengan tepat melalui diskusi kelompok.',
      'Murid dapat melafalkan dan menghafalkan lima Asmaulhusna beserta artinya secara tartil dengan makhraj yang benar.',
      'Murid dapat mengidentifikasi contoh perilaku meneladani sifat Al-Malik, Al-Aziz, Al-Quddus, As-Salam, dan Al-Mu’min di lingkungan sekolah dan rumah.',
      'Murid dapat merancang karya kreatif berupa kartu kaligrafi atau poster mini akhlak mulia Asmaulhusna secara berkelompok.',
      'Murid dapat membiasakan sikap tertib, menjaga kebersihan kelas, menjaga lisan, dan menciptakan rasa aman bagi teman sebaya.',
    ],
    alurTujuanPembelajaran: [
      'Tahap 1 (Pertemuan 1 — Pemahaman Konsep & Dalil): Murid mengenal arti lima Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min) serta landasan Q.S. Al-A’raf/7:180 (Fase B / Kelas 4 Sem Ganjil).',
      'Tahap 2 (Pertemuan 1 — Eksplorasi & Pelafalan): Murid melafalkan lima Asmaulhusna secara tartil dan memasangkan arti serta contoh perilaku sehari-hari.',
      'Tahap 3 (Pertemuan 2 — Aplikasi & Karya Kreatif): Murid meneladani sifat Asmaulhusna melalui studi kasus kelas dan membuat karya poster mini/kartu kaligrafi.',
      'Tahap 4 (Pertemuan 2 — Pembiasaan & Refleksi): Murid mempresentasikan karya (Gallery Walk), menyusun komitmen kebaikan harian, dan menuntaskan evaluasi.',
    ],
    pemahamanBermakna:
      'Mengenal dan menghayati Asmaulhusna menumbuhkan kesadaran mendalam bahwa Allah Swt. adalah Raja yang Maha Mulia, Maha Suci, Maha Pemberi Kedamaian, dan Maha Pemberi Keamanan sehingga murid terdorong menebarkan kedamaian serta menjaga kesucian hati dan lingkungan.',
    pertanyaanPemantik: [
      'Mengapa kita perlu mengenal nama-nama indah Allah Swt. (Asmaulhusna) sejak usia sekolah dasar?',
      'Bagaimana cara meneladani sifat As-Salam dan Al-Quddus ketika bermain dan belajar bersama teman di kelas?',
      'Apa akibatnya jika di lingkungan sekolah tidak ada sikap saling memberi rasa aman dan damai?',
    ],
    kemitraanPembelajaran:
      'Murid berkolaborasi aktif dalam kelompok belajar heterogen dengan sistem tutor sebaya (peer tutoring) dan melibatkan orang tua dalam pembiasaan akhlak harian di rumah.',
    lingkunganPembelajaran:
      'Ruang kelas SD/MI yang tertata bersih, nyaman, bernuansa Islami, inklusif, serta mendukung dialog terbuka dan pembiasaan adab yang santun.',
    pemanfaatanDigital:
      'Audio murottal Asmaulhusna, tayangan video kisah teladan anak saleh, kartu flash digital/Canva sederhana, serta kuis interaktif kelas.',
  },
  pengalamanBelajar: {
    pertemuanList: [
      {
        pertemuanKe: 1,
        judulPertemuan: 'Mengenal Makna & Hafalan Lima Asmaulhusna',
        alokasiWaktu: '2 JP × 35 Menit (70 Menit)',
        tujuanKhusus:
          'Murid memahami arti lima Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min) dan mampu melafalkannya dengan tepat.',
        pendahuluan: [...STANDARD_PENDAHULUAN_STEPS],
        memahami: [
          'Murid menyimak pelafalan lima Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min) yang dicontohkan guru maupun melalui media audio.',
          'Murid menirukan pelafalan bersama-sama dan berpasangan dengan teman sebangku sambil memperhatikan panjang-pendek bacaan.',
          'Murid membaca uraian makna masing-masing Asmaulhusna pada buku ajar dan merumuskan arti kata kuncinya.',
        ],
        mengaplikasikan: [
          'Murid berdiskusi dalam kelompok kecil untuk memasangkan kartu lafaz Asmaulhusna dengan arti serta contoh sikap sehari-hari.',
          'Murid memecahkan studi kasus singkat tentang cara menjaga kebersihan lingkungan kelas (Al-Quddus) dan menahan amarah (Al-Aziz).',
        ],
        refleksiInti: [
          'Murid mempresentasikan hasil pasangan kartu kelompok di depan kelas secara percaya diri.',
          'Murid memberikan apresiasi santun dan masukan positif kepada kelompok penyaji.',
        ],
        penutup: [
          'Murid bersama guru menyimpulkan kembali arti lima Asmaulhusna melalui tepuk edukatif atau lagu Asmaulhusna.',
          'Murid mengisi refleksi singkat perasaan belajar hari ini dan menerima tugas pembiasaan di rumah bersama orang tua.',
          'Murid membaca doa kafaratul majelis dan menjawab salam penutup guru.',
        ],
      },
      {
        pertemuanKe: 2,
        judulPertemuan: 'Meneladani Akhlak Asmaulhusna & Karya Poster Mini',
        alokasiWaktu: '2 JP × 35 Menit (70 Menit)',
        tujuanKhusus:
          'Murid mampu mempraktikkan contoh akhlak meneladani Asmaulhusna serta membuat karya poster/kaligrafi sederhana.',
        pendahuluan: [...STANDARD_PENDAHULUAN_STEPS],
        memahami: [
          'Murid mencermati tayangan atau cerita bergambar tentang perilaku anak yang amanah, pemaaf, dan suka menolong teman.',
          'Murid mengidentifikasi hubungan antara perilaku terpuji tersebut dengan sifat Al-Malik, As-Salam, dan Al-Mu’min.',
        ],
        mengaplikasikan: [
          'Murid secara berkelompok merancang karya poster mini atau kartu kaligrafi Asmaulhusna lengkap dengan pesan ajakan berakhlak mulia.',
          'Murid mendemonstrasikan sikap saling menghargai, berbagi tugas, dan menjaga kerapian meja kerja selama berkarya.',
        ],
        refleksiInti: [
          'Murid memajang dan mempresentasikan karya poster mini di sudut galeri kelas (Gallery Walk).',
          'Murid menyusun komitmen pribadi harian untuk membiasakan satu kebaikan setiap hari.',
        ],
        penutup: [
          'Murid mengerjakan soal evaluasi akhir secara jujur dan mandiri.',
          'Murid menyimak penguatan nilai akhlakul karimah dari guru, berdoa penutup, dan mengucap salam.',
        ],
      },
    ],
  },
  asesmenRingkasan: {
    diagnostik:
      'Pemetaan kesiapan belajar, kemampuan membaca huruf Arab dasar, dan pemahaman awal murid tentang nama-nama indah Allah Swt.',
    formatif:
      'Observasi sikap selama diskusi kelompok, praktik pelafalan dan hafalan lima Asmaulhusna, serta penilaian proses pembuatan poster mini.',
    sumatif:
      'Tes tertulis (Pilihan Ganda dan Uraian HOTS) serta penilaian produk karya kaligrafi/poster akhlak mulia Asmaulhusna.',
  },
  lampiran1Diagnostik: {
    pengantar:
      'Asesmen diagnostik dilaksanakan selama 15 menit pertama pada awal pertemuan untuk memetakan kondisi sosial-emosional, gaya belajar (visual, auditori, kinestetik), kemampuan literasi huruf Hijaiyah, serta pengetahuan awal murid SD/MI mengenai lima Asmaulhusna. Informasi diagnostik ini digunakan guru untuk menyusun pembelajaran berdiferensiasi pada kelompok belajar agar murid yang memerlukan pendampingan terbantu sejak awal dan murid yang sudah mahir memperoleh tantangan belajar yang bermakna.',
    instrumenNonKognitif: [
      'Bagaimana perasaanmu saat mengikuti pelajaran Pendidikan Agama Islam hari ini? (Sangat Senang / Tenang / Masih Mengantuk / Butuh Semangat)',
      'Kegiatan belajar apa yang paling kamu sukai di kelas? (Mendengarkan kisah Islami, menyanyikan lagu Asmaulhusna, mewarnai/kaligrafi, atau diskusi bermain peran)',
      'Apakah kamu terbiasa membaca doa harian, Iqra’, atau Al-Qur’an di rumah bersama orang tua atau guru mengaji?',
      'Bagaimana suasana belajar di rumah yang membuatmu paling nyaman dan mudah memahami pelajaran?',
      'Siapa teman di kelas yang paling nyaman diajak bekerja sama dan berlatih hafalan saat tugas kelompok?',
    ],
    instrumenKognitif: [
      'Pernahkah kamu mendengar istilah Asmaulhusna? Sebutkan 2 contoh nama baik Allah Swt. beserta artinya yang sudah kamu ketahui!',
      'Bacalah lafaz Arab berikut secara perlahan: اَلْمَلِكُ – اَلْعَزِيْزُ – اَلْقُدُّوْسُ – اَلسَّلَامُ. Huruf atau harakat mana yang menurutmu paling mudah atau sulit dibaca?',
      'Jika melihat teman sedang bersedih, dijauhi, atau bertengkar di halaman sekolah, sikap Islami apa yang sebaiknya kamu lakukan?',
      'Mengapa kita wajib menjaga kebersihan badan, pakaian, kelas, dan tempat salat sebelum beribadah kepada Allah Swt.?',
      'Berikan satu contoh perbuatan amanah (dapat dipercaya) ketika diberi tanggung jawab oleh guru atau orang tua!',
    ],
    tindakLanjutPemetaan:
      'Berdasarkan hasil pemetaan awal, guru membagi pendampingan ke dalam 3 kategori kesiapan belajar: (1) Kelompok Perlu Bimbingan: murid yang belum lancar membaca huruf Arab bersambung dibimbing dengan kartu huruf berharakat jelas dan tutor sebaya; (2) Kelompok Berkembang: murid yang sudah mengenal arti dasar dilatih mengaitkan sifat Allah dengan contoh sikap di kelas; (3) Kelompok Siap/Mahir: murid yang sudah fasih dan hafal diarahkan menjadi pemimpin diskusi kelompok kecil serta diberi pengayaan hafalan Q.S. Al-A’raf/7:180.',
  },
  lampiran2PenilaianSikap: {
    pengantar:
      'Penilaian non-tes dilaksanakan melalui observasi langsung terhadap sikap spiritual dan sosial murid selama proses pembelajaran berlangsung (pendahuluan, diskusi kelompok, karya, dan penutup). Instrumen ini mengacu pada Dimensi Profil Lulusan (Keimanan dan Ketakwaan, Penalaran Kritis, Kolaborasi, Kemandirian, Kreativitas, Kewargaan) serta nilai Profil Pelajar Rahmatan lil Alamin (Ta’addub, Qudwah, Tasamuh) agar pembinaan karakter murid terpantau secara objektif dan berkelanjutan.',
    aspekSikap: [
      {
        aspek: 'Religius & Adab (Ta’addub)',
        indikator: 'Berdoa dengan khusyuk sebelum dan sesudah belajar serta bersikap santun kepada guru dan teman.',
        skor4: 'Selalu berdoa dengan khusyuk dan bersikap sangat santun dalam ucapan maupun tindakan tanpa perlu diingatkan.',
        skor3: 'Sering berdoa dengan tertib dan bersikap sopan saat berinteraksi di kelas.',
        skor2: 'Berdoa dan bersikap sopan apabila sesekali diingatkan oleh guru atau teman.',
        skor1: 'Belum menunjukkan kekhusyukan berdoa dan masih perlu bimbingan adab belajar secara intensif.',
      },
      {
        aspek: 'Cinta Damai & Amanah (As-Salam / Al-Mu’min)',
        indikator: 'Menjaga ucapan yang baik, tidak mengganggu teman, serta menjaga kepercayaan dan ketertiban kelas.',
        skor4: 'Aktif menjaga kedamaian kelas, menenangkan teman yang berselisih, dan selalu menjaga lisan serta barang milik teman.',
        skor3: 'Menjaga ucapan dengan baik, jujur, serta tidak mengganggu ketertiban belajar.',
        skor2: 'Terkadang masih berselisih ringan atau kurang fokus namun segera meminta maaf saat diingatkan.',
        skor1: 'Sering mengganggu ketenangan teman dan memerlukan pendampingan khusus dalam pengendalian emosi.',
      },
      {
        aspek: 'Kebersihan & Gotong Royong (Al-Quddus)',
        indikator: 'Menjaga kebersihan meja, kelas, dan alat belajar serta aktif bekerja sama dalam kelompok.',
        skor4: 'Berinisiatif menjaga kebersihan kelas tanpa diminta dan membagi peran tugas kelompok secara adil.',
        skor3: 'Ikut menjaga kebersihan lingkungan belajar dan menyelesaikan bagian tugas kelompoknya.',
        skor2: 'Membersihkan kelas atau berdiskusi kelompok hanya ketika diminta oleh teman atau guru.',
        skor1: 'Kurang peduli terhadap kebersihan sekitar dan enggan terlibat aktif dalam kerja sama kelompok.',
      },
      {
        aspek: 'Kemandirian & Tanggung Jawab (Al-Aziz)',
        indikator: 'Menunjukkan inisiatif berlatih hafalan, menyelesaikan LKPD secara jujur, dan percaya diri menyampaikan gagasan.',
        skor4: 'Sangat mandiri menyelesaikan seluruh tugas secara jujur, tepat waktu, dan berani tampil penuh percaya diri.',
        skor3: 'Menyelesaikan tugas secara mandiri dan berani menyampaikan pendapat apabila ditunjuk.',
        skor2: 'Menyelesaikan sebagian tugas dan masih membutuhkan motivasi agar percaya diri dan tuntas.',
        skor1: 'Belum menuntaskan tugas secara mandiri dan masih bergantung penuh pada bantuan guru atau teman.',
      },
    ],
    jurnalObservasiKeterangan:
      'Guru mencatat setiap kejadian menonjol (perilaku teladan maupun sikap yang perlu pembinaan khusus) pada jurnal observasi harian di atas. Perhitungan Nilai Sikap = (Jumlah Skor Perolehan ÷ 16) × 100 dengan kategori: Sangat Baik/Membudaya (86–100), Baik/Mulai Berkembang (75–85), Cukup (60–74), dan Perlu Bimbingan (<60) sebagai bahan tindak lanjut pembinaan karakter bersama wali murid.',
  },
  lampiran3AsesmenFormatif: {
    pengantar:
      'Asesmen formatif merupakan penilaian proses (assessment for learning dan assessment as learning) yang difokuskan untuk memantau perkembangan keterampilan murid dalam melafalkan, menghafalkan lima Asmaulhusna beserta artinya secara tartil, mempraktikkan simulasi sikap teladan, serta menghasilkan karya poster mini. Umpan balik diberikan langsung selama kegiatan kelas agar murid dapat segera memperbaiki bacaan maupun hasil karyanya.',
    rubrikPraktik: [
      {
        kriteria: 'Ketepatan Makhraj & Tajwid Pelafalan',
        sangatBaik: 'Melafalkan seluruh 5 Asmaulhusna dengan makhraj huruf, alif lam qamariyah/syamsiyah, dan harakat sangat fasih.',
        baik: 'Melafalkan 5 Asmaulhusna dengan benar, hanya terdapat 1 kekeliruan ringan panjang-pendek bacaan.',
        cukup: 'Mampu melafalkan 3–4 Asmaulhusna dengan bimbingan dan contoh suara sesekali dari guru.',
        perluBimbingan: 'Masih kesulitan membedakan bunyi huruf dan harakat; memerlukan latihan talqin langsung bertahap.',
      },
      {
        kriteria: 'Kelancaran Hafalan Lafaz dan Arti',
        sangatBaik: 'Hafal seluruh 5 Asmaulhusna beserta arti lengkapnya secara runtut, lancar, dan tanpa keraguan.',
        baik: 'Hafal seluruh lafaz dan arti dengan sedikit jeda singkat untuk mengingat urutan bacaan.',
        cukup: 'Hafal 3 Asmaulhusna beserta artinya secara tepat, sedangkan 2 lainnya masih melihat kartu kata.',
        perluBimbingan: 'Baru hafal 1–2 Asmaulhusna, perlu pengulangan rutin menggunakan kartu flash bergambar.',
      },
      {
        kriteria: 'Praktik Simulasi Akhlak & Pemecahan Kasus',
        sangatBaik: 'Mampu menunjukkan simulasi sikap meneladani Asmaulhusna dengan ekspresif, santun, dan solusi bijak.',
        baik: 'Mampu mempraktikkan contoh sikap sesuai kasus yang diberikan dengan runtut dan sopan.',
        cukup: 'Mampu menjawab pertanyaan kasus secara lisan namun simulasi perannya masih perlu diarahkan.',
        perluBimbingan: 'Belum mampu menghubungkan makna sifat Allah dengan contoh tindakan sehari-hari di kelas.',
      },
      {
        kriteria: 'Kreativitas & Kerapian Karya Poster Mini',
        sangatBaik: 'Tulisan kaligrafi sangat rapi, pesan akhlak jelas dan menggugah, serta komposisi warna sangat serasi.',
        baik: 'Tulisan rapi dan terbaca jelas, pesan akhlak sesuai tema, serta tata letak warna menarik.',
        cukup: 'Tulisan cukup terbaca namun pesan ajakan kebaikan dan hiasan poster belum sepenuhnya tuntas.',
        perluBimbingan: 'Karya belum selesai atau tulisan sulit terbaca sehingga memerlukan pendampingan langkah kerja.',
      },
    ],
    panduanPenilaianHarian:
      'Rumus Nilai Formatif Keterampilan = (Total Skor Perolehan ÷ 16) × 100. Konversi Predikat: 86–100 (Sangat Baik / Mahir), 75–85 (Baik / Cakap), 60–74 (Cukup / Layak), dan <60 (Perlu Bimbingan). Murid dinyatakan tuntas keterampilan apabila mencapai skor minimal 75 (kategori Baik/Cakap); murid di bawah 75 diberikan latihan ulang terbimbing pada pertemuan berikutnya.',
  },
  lampiran4AsesmenSumatif: {
    pengantar:
      'Asesmen sumatif dilaksanakan pada akhir lingkup materi selama 35 menit untuk mengukur ketercapaian seluruh Tujuan Pembelajaran secara objektif dan komprehensif. Perangkat asesmen ini disusun secara berjenjang mulai dari level pemahaman konsep dasar (C1–C2), penerapan dalam situasi sekolah (C3), hingga penalaran tingkat tinggi atau HOTS (C4) melalui soal Pilihan Ganda dan Uraian.',
    kisiKisi: [
      {
        no: 1,
        indikator: 'Menyebutkan dan menentukan arti Asmaulhusna Al-Malik dan Al-Quddus dengan tepat.',
        levelKognitif: 'C1 – C2 (Memahami)',
        bentukSoal: 'Pilihan Ganda (No. 1–2)',
      },
      {
        no: 2,
        indikator: 'Menjelaskan makna Asmaulhusna Al-Aziz sebagai sifat keperkasaan dan kemuliaan Allah Swt.',
        levelKognitif: 'C2 (Memahami)',
        bentukSoal: 'Pilihan Ganda (No. 3)',
      },
      {
        no: 3,
        indikator: 'Mengidentifikasi contoh perilaku nyata meneladani sifat Al-Quddus, As-Salam, dan Al-Mu’min di sekolah.',
        levelKognitif: 'C3 (Menerapkan)',
        bentukSoal: 'Pilihan Ganda (No. 4–5) & Uraian (No. 1)',
      },
      {
        no: 4,
        indikator: 'Menganalisis studi kasus kepemimpinan adil, pengendalian emosi, dan hikmah akhlak mulia Asmaulhusna.',
        levelKognitif: 'C4 (Menganalisis / HOTS)',
        bentukSoal: 'Uraian HOTS (No. 2–3)',
      },
    ],
    soalPilihanGanda: [
      {
        nomor: 1,
        pertanyaan: 'Asmaulhusna "Al-Malik" mengandung arti bahwa Allah Swt. adalah ....',
        pilihan: [
          'A. Maha Suci',
          'B. Maha Raja / Penguasa seluruh alam',
          'C. Maha Pemberi Rasa Aman',
          'D. Maha Sejahtera',
        ],
        kunciJawaban: 'B',
      },
      {
        nomor: 2,
        pertanyaan: 'Allah Swt. Maha Suci dari segala sifat kekurangan merupakan makna dari Asmaulhusna ....',
        pilihan: ['A. Al-Quddus', 'B. Al-Aziz', 'C. Al-Mu’min', 'D. As-Salam'],
        kunciJawaban: 'A',
      },
      {
        nomor: 3,
        pertanyaan: 'Makna Asmaulhusna "Al-Aziz" adalah ....',
        pilihan: [
          'A. Maha Penyayang',
          'B. Maha Pemberi Keselamatan',
          'C. Maha Mulia / Maha Perkasa',
          'D. Maha Mengetahui',
        ],
        kunciJawaban: 'C',
      },
      {
        nomor: 4,
        pertanyaan: 'Perilaku Ahmad yang selalu membuang sampah pada tempatnya dan menjaga kebersihan tempat wudu mencerminkan keteladanan sifat ....',
        pilihan: ['A. Al-Malik', 'B. Al-Quddus', 'C. Al-Mu’min', 'D. Al-Aziz'],
        kunciJawaban: 'B',
      },
      {
        nomor: 5,
        pertanyaan: 'Menyebarkan salam, tidak mengejek teman, dan mendamaikan teman yang berselisih adalah contoh meneladani ....',
        pilihan: ['A. As-Salam', 'B. Al-Malik', 'C. Al-Quddus', 'D. Al-Khaliq'],
        kunciJawaban: 'A',
      },
    ],
    soalUraian: [
      {
        nomor: 1,
        pertanyaan: 'Tuliskan dua contoh perbuatan nyata di kelas untuk meneladani sifat Allah Swt. Al-Mu’min (Maha Pemberi Rasa Aman)!',
        pedomanJawaban: 'Tidak mengganggu atau merundung teman, menjaga barang milik teman agar tidak rusak/hilang, serta jujur saat berbicara.',
        skorMaks: 10,
      },
      {
        nomor: 2,
        pertanyaan: 'Fatimah menjadi ketua kelas yang adil, tidak sombong, dan selalu mengajak teman-temannya menjaga kebersihan. Jelaskan dua Asmaulhusna yang diteladani Fatimah!',
        pedomanJawaban: 'Al-Malik (memimpin dengan adil dan tidak sombong karena kekuasaan milik Allah) dan Al-Quddus (menjaga kebersihan diri dan kelas).',
        skorMaks: 10,
      },
      {
        nomor: 3,
        pertanyaan: 'Mengapa seorang anak yang meneladani sifat Al-Aziz harus mampu menahan amarah dan memiliki sikap percaya diri dalam kebaikan?',
        pedomanJawaban: 'Karena kemuliaan sejati lahir dari keteguhan hati melakukan kebaikan, menjaga harga diri dari perbuatan tercela, dan mampu mengendalikan emosi.',
        skorMaks: 10,
      },
    ],
    rumusNilaiAkhir:
      'Skor PG (5 soal × 10 = 50) + Skor Uraian (3 soal × 10 = 30) = Skor Maksimal 80. Nilai Akhir = (Total Skor Perolehan ÷ 80) × 100. Murid mencapai KKTP apabila memperoleh Nilai Akhir ≥ 75; nilai < 75 mengikuti program remedial dan nilai ≥ 80 berhak mengikuti pengayaan.',
  },
  lampiran5Refleksi: {
    pengantar:
      'Refleksi dan umpan balik merupakan bagian inti dari pembelajaran mendalam (Deep Learning) agar guru dan murid mengevaluasi pemahaman materi, pengalaman emosional selama belajar, serta sikap kolaborasi secara jujur. Hasil refleksi menjadi dasar bagi guru untuk menyesuaikan strategi pengajaran pada pertemuan selanjutnya.',
    refleksiPesertaDidik: [
      'Bagian pelajaran mana tentang lima Asmaulhusna yang paling mudah kamu pahami dan paling berkesan hari ini? Jelaskan alasannya!',
      'Asmaulhusna manakah yang sudah berhasil kamu hafalkan beserta artinya dengan lancar tanpa melihat catatan?',
      'Kegiatan apa (berdiskusi, membaca lafaz Arab, membuat poster mini, atau bermain peran) yang membuatmu paling bersemangat belajar?',
      'Kebaikan nyata apa yang akan kamu biasakan di sekolah dan di rumah mulai hari ini sebagai wujud meneladani Asmaulhusna?',
      'Adakah kata, cara pelafalan, atau makna sifat Allah Swt. yang masih terasa sulit dan ingin kamu tanyakan kepada guru?',
    ],
    refleksiPendidik: [
      'Apakah seluruh murid terlibat aktif dan menunjukkan antusiasme selama fase Memahami, Mengaplikasikan, dan Refleksi?',
      'Apakah alokasi waktu pada setiap tahapan kegiatan sudah proporsional untuk melatih pelafalan lafaz Arab secara merata?',
      'Media pembelajaran dan model diskusi mana yang paling efektif membantu murid memahami makna lima Asmaulhusna?',
      'Murid mana saja yang telah melampaui batas ketuntasan (KKTP ≥ 75) dan siapa yang membutuhkan bimbingan remedial khusus?',
      'Perbaikan metode, alat peraga, atau pengelompokan belajar apa yang perlu disiapkan guru untuk materi pertemuan berikutnya?',
    ],
    lembarUmpanBalikTeman: [
      'Teman kelompok saya aktif membantu menghafal dan menyimak bacaan Asmaulhusna dengan sabar.',
      'Teman saya berbicara dengan tutur kata yang santun dan menghargai pendapat anggota kelompok lain.',
      'Teman saya ikut berbagi tugas secara adil dan menjaga kebersihan meja saat membuat karya poster mini.',
      'Kami menyelesaikan seluruh aktivitas kelompok tepat waktu dengan suasana yang rukun dan menyenangkan.',
    ],
  },
  lampiran6MateriLengkap: {
    judulMateri: 'Meneladani Kemuliaan Lima Asmaulhusna dalam Kehidupan Sehari-Hari',
    dalilNaqli: {
      sumber: 'Q.S. Al-A’raf / 7: 180',
      teksArab: 'وَلِلّٰهِ الْاَسْمَاۤءُ الْحُسْنٰى فَادْعُوْهُ بِهَاۖ وَذَرُوا الَّذِيْنَ يُلْحِدُوْنَ فِيْٓ اَسْمَاۤىِٕهٖۗ سَيُجْزَوْنَ مَا كَانُوْا يَعْمَلُوْنَ',
      transliterasi:
        'Wa lillāhil-asmā’ul-ḥusnā fad‘ūhu bihā wa żarul-lażīna yulḥidūna fī asmā’ih(ī), sayujzauna mā kānū ya‘malūn(a).',
      terjemahan:
        'Dan Allah memiliki Asmaulhusna (nama-nama yang terbaik), maka bermohonlah kepada-Nya dengan menyebut Asmaulhusna itu dan tinggalkanlah orang-orang yang menyalahartikan nama-nama-Nya. Mereka kelak akan mendapat balasan terhadap apa yang telah mereka kerjakan.',
    },
    uraianMendalam: [
      'Asmaulhusna berasal dari dua kata bahasa Arab, yaitu Al-Asma (nama-nama) dan Al-Husna (yang baik, indah, dan sempurna). Secara istilah, Asmaulhusna adalah nama-nama Allah Swt. yang paling agung dan indah yang mencerminkan kesempurnaan sifat ketuhanan-Nya. Mengenal Asmaulhusna merupakan fondasi utama akidah Islam sebagaimana diperintahkan dalam Q.S. Al-A’raf ayat 180 agar umat Islam berdoa dengan menyebut nama-nama terbaik Allah dan meyakini keesaan-Nya dalam kehidupan sehari-hari.',
      'Pertama, Al-Malik (المَلِكُ) berarti Allah Swt. Maha Raja yang menguasai, mengatur, dan memelihara seluruh alam semesta secara mutlak. Manusia hanya diberi amanah sementara oleh Allah, sehingga tidak pantas bersikap sombong atau sewenang-wenang ketika menjadi ketua kelas atau pemimpin kelompok. Kedua, Al-Aziz (العَزِيْزُ) berarti Maha Mulia dan Maha Perkasa; murid meneladaninya dengan bersikap tangguh, mandiri dalam belajar, menjaga kehormatan diri dari perbuatan curang, dan mampu mengendalikan amarah.',
      'Ketiga, Al-Quddus (القُدُّوْسُ) berarti Allah Swt. Maha Suci dari segala kekurangan, cela, dan sifat yang tidak layak bagi keagungan-Nya. Keteladanan murid terhadap Al-Quddus diwujudkan dengan menyucikan hati dari iri dengki serta menjaga kebersihan badan, pakaian seragam, ruang kelas, dan tempat ibadah sebelum berwudu serta salat. Keempat, As-Salam (السَّلَامُ) bermakna Allah Maha Pemberi Keselamatan dan Kedamaian bagi seluruh makhluk-Nya.',
      'Kelima, Al-Mu’min (المُؤْمِنُ) berarti Allah Swt. Maha Pemberi Rasa Aman dan Ketenteraman di dalam hati hamba-hamba-Nya. Ketika lima sifat agung ini dihayati bersama, murid terdorong menebarkan salam, menjauhi perilaku perundungan (bullying), menjaga amanah teman, serta menjadikan lingkungan sekolah dan keluarga terasa damai, bersih, dan penuh kasih sayang.',
    ],
    tajwidAtauKonsepKunci: [
      'Al-Malik (المَلِكُ — Alif Lam Qamariyah): Huruf Lam mati dibaca jelas karena bertemu huruf Mim berharakat fathah.',
      'Al-Aziz (العَزِيْزُ — Alif Lam Qamariyah & Mad Thabi‘i): Lam dibaca jelas dan huruf Zai berharakat kasrah bertemu Ya sukun dibaca panjang 2 harakat.',
      'Al-Quddus (القُدُّوْسُ — Tasydid & Mad Arid Lissukun): Huruf Dal bertasydid ditekan mantap; saat waqaf dibaca panjang 2–6 harakat.',
      'As-Salam (السَّلَامُ — Alif Lam Syamsiyah): Huruf Lam tidak dilafalkan, melainkan langsung melebur ke huruf Sin yang bertasydid.',
      'Al-Mu’min (المُؤْمِنُ — Hamzah Sukun): Bunyi hamzah mati setelah huruf Mim berharakat dammah dibaca tegas tanpa memantul.',
    ],
    implementasiKehidupan: [
      'Menjalankan peran sebagai ketua kelas atau anggota piket secara adil, rendah hati, dan penuh amanah (teladan Al-Malik).',
      'Berani membela kebenaran dengan santun, sabar menahan emosi saat diejek, dan tidak mudah putus asa dalam belajar (teladan Al-Aziz).',
      'Membiasakan berwudu dengan tertib, membuang sampah pada tempatnya, serta menjaga kebersihan meja dan musala sekolah (teladan Al-Quddus).',
      'Menebarkan salam saat bertemu guru dan teman, bertutur kata lembut, serta mendamaikan teman yang berselisih (teladan As-Salam).',
      'Menjaga lisan dan tangan agar tidak menyakiti siapa pun, menjaga barang titipan teman, serta menolak segala bentuk perundungan (teladan Al-Mu’min).',
      'Berdoa menyebut Asmaulhusna sebelum memulai aktivitas belajar dan sebelum tidur bersama keluarga di rumah.',
    ],
  },
  lampiran7MediaDigital: {
    pengantar:
      'Pemanfaatan media digital dalam modul ajar ini menerapkan kerangka TPACK (Technological Pedagogical Content Knowledge) untuk mendukung pembelajaran mendalam (Deep Learning) secara visual, auditori, dan kinestetik. Integrasi media dipilih secara terkurasi agar murid SD/MI lebih cepat menghafal lafaz Arab, memahami makna secara konkret, dan berpartisipasi aktif dalam evaluasi interaktif kelas.',
    daftarMedia: [
      {
        namaMedia: 'Audio Murottal & Lagu Edukasi Asmaulhusna',
        jenis: 'Media Audio / Video',
        kegunaanDalamKelas:
          'Memberikan model pelafalan makhraj, panjang-pendek harakat, serta irama lagu edukasi agar murid bersemangat menghafal lima Asmaulhusna secara klasikal.',
        tautanAtauSumber: 'Platform Rumah Belajar / Video Edukasi PAI SD/MI Terverifikasi',
      },
      {
        namaMedia: 'Kartu Flash Digital & Poster Interaktif (Canva)',
        jenis: 'Media Visual Grafis',
        kegunaanDalamKelas:
          'Menampilkan tulisan Arab berharakat besar, arti kata, dan ilustrasi contoh perilaku teladan untuk permainan tebak pasangan dalam diskusi kelompok.',
        tautanAtauSumber: 'Slide Presentasi Guru & Galeri Poster Kelas',
      },
      {
        namaMedia: 'Al-Qur’an Digital Kemenag RI',
        jenis: 'Aplikasi / Web Referensi',
        kegunaanDalamKelas:
          'Menayangkan teks Q.S. Al-A’raf ayat 180 beserta terjemahan resmi dan tafsir ringkas Kementerian Agama RI sebagai rujukan dalil kelas.',
        tautanAtauSumber: 'https://quran.kemenag.go.id',
      },
      {
        namaMedia: 'Media Pembelajaran Interaktif & Kuis Gamifikasi',
        jenis: 'Evaluasi Gamifikasi',
        kegunaanDalamKelas:
          'Menyajikan materi interaktif terhubung dengan modul ajar, simulasi kartu kasus, dan kuis cepat untuk mengecek penguasaan murid secara langsung.',
        tautanAtauSumber: 'Portal Media Interaktif Terintegrasi pada Aplikasi Modul Ajar',
      },
    ],
    panduanPemanfaatanAman:
      'Guru mendampingi penuh penggunaan perangkat digital (proyektor, laptop, atau gawai murid), memastikan seluruh materi dan tautan bebas iklan maupun konten yang tidak pantas untuk anak. Durasi tatap layar dibatasi maksimal 20–30% jam pelajaran agar tetap seimbang dengan aktivitas hafalan lisan langsung, diskusi tatap muka, dan pembuatan karya poster manual. Sebagai antisipasi kendala jaringan listrik/internet, guru menyiapkan kartu flash cetak dan salinan audio luring.',
  },
  lampiran8Lkpd: {
    judulLkpd: 'Lembar Kerja Peserta Didik (LKPD): Meneladani Kemuliaan Lima Asmaulhusna',
    pengantar:
      'Lembar Kerja Peserta Didik (LKPD) ini disusun berbasis pembelajaran aktif untuk membantu murid kelas SD/MI memahami lafaz, arti, serta penerapan lima Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min). Murid diajak berpikir kritis melalui analisis kasus nyata di lingkungan sekolah dan berkolaborasi merancang karya ajakan kebaikan.',
    petunjukBelajar: [
      'Awali seluruh kegiatan belajar dengan membaca Basmalah dan doa memohon ilmu yang bermanfaat.',
      'Tuliskan identitas nama lengkap, kelas, dan nama anggota kelompokmu pada tabel yang tersedia dengan rapi.',
      'Bacalah setiap instruksi tugas dengan teliti dan pahami maksud soal sebelum mulai menulis jawaban.',
      'Berdiskusilah secara santun, saling mendengarkan pendapat teman, dan berbagi peran tugas secara adil.',
      'Kerjakan bagian tugas mandiri dengan jujur, rapi, serta kumpulkan tepat waktu kepada guru untuk diperiksa.',
    ],
    tugasPerPertemuan: [
      {
        nomor: 1,
        judulAktivitas: 'Pertemuan 1 — Mencocokkan Lafaz, Arti, dan Sikap Teladan',
        instruksi: 'Pasangkan dan jelaskan arti dari lima Asmaulhusna berikut serta tuliskan satu contoh perbuatan nyata yang sesuai di sekolah atau rumah!',
        daftarSoal: [
          'اَلْمَلِكُ (Al-Malik) artinya .............................. | Contoh sikap teladan: ..............................',
          'اَلْعَزِيْزُ (Al-Aziz) artinya .............................. | Contoh sikap teladan: ..............................',
          'اَلْقُدُّوْسُ (Al-Quddus) artinya .............................. | Contoh sikap teladan: ..............................',
          'اَلسَّلَامُ (As-Salam) artinya .............................. | Contoh sikap teladan: ..............................',
          'اَلْمُؤْمِنُ (Al-Mu’min) artinya .............................. | Contoh sikap teladan: ..............................',
        ],
        catatanJawaban: 'Tuliskan jawaban dengan jelas dan rapi pada kotak ruang jawaban di bawah atau di buku tugas PAI.',
      },
      {
        nomor: 2,
        judulAktivitas: 'Pertemuan 2 — Studi Kasus Kelas & Rancangan Poster Akhlak Mulia',
        instruksi: 'Diskusikan permasalahan berikut bersama kelompokmu lalu rancanglah poster mini ajakan berakhlak mulia!',
        daftarSoal: [
          'Kasus 1: Di sudut kelas terdapat sampah kertas berserakan dan meja berantakan, tetapi belum ada yang membersihkannya. Asmaulhusna apa yang harus kita teladani dan tindakan nyata apa yang kamu lakukan?',
          'Kasus 2: Dua temanmu bertengkar karena berebut alat tulis saat jam istirahat hingga menimbulkan suasana tidak nyaman. Bagaimana cara mendamaikan mereka sesuai teladan As-Salam dan Al-Mu’min?',
          'Kasus 3: Bagaimana sikap seorang ketua kelompok yang meneladani sifat Al-Malik dan Al-Aziz ketika ada anggota kelompok yang kesulitan membaca?',
          'Proyek Mini: Tuliskan 1 slogan kalimat ajakan kebaikan dan hiaslah dengan kaligrafi sederhana Asmaulhusna pilihan kelompokmu!',
        ],
        catatanJawaban: 'Hasil rancangan slogan dan poster mini dipresentasikan pada sesi Gallery Walk dan dinilai dengan rubrik karya.',
      },
    ],
    rubrikPenilaianLkpd:
      'Ketepatan Isi & Pemahaman Konsep (40%): ketepatan arti 5 Asmaulhusna dan solusi studi kasus; Kerapian & Kejelasan Tulisan/Karya (30%): kelengkapan tulisan berharakat dan estetika slogan; Kerja Sama & Kejujuran (30%): kontribusi aktif kelompok serta kejujuran mengerjakan bagian mandiri. Nilai Akhir = Total Skor 0–100 (KKTP ≥ 75).',
  },
  lampiran9PengayaanRemedial: {
    pengantar:
      'Program pengayaan dan remedial merupakan layanan tindak lanjut pembelajaran berdiferensiasi setelah guru menganalisis hasil asesmen formatif, LKPD, dan evaluasi sumatif. Layanan ini menjamin murid yang belum tuntas memperoleh pendampingan terarah sesuai kesulitannya, sementara murid yang telah melampaui KKTP mendapat pengayaan bermakna guna mengoptimalkan potensinya.',
    programPengayaan: {
      sasaran: 'Murid yang telah mencapai atau melampaui Kriteria Ketercapaian Tujuan Pembelajaran (nilai ≥ 80).',
      tujuan: 'Memperluas wawasan keagamaan, hafalan dalil naqli, kreativitas literasi Islami, serta melatih kepemimpinan dan keteladanan akhlak di kelas.',
      kegiatan: [
        'Menghafalkan Q.S. Al-A’raf ayat 180 beserta terjemahannya dengan bacaan tartil dan fasih.',
        'Membuat buku saku mini berisi 10 Asmaulhusna tambahan lengkap dengan tulisan Arab, arti, dan gambar ilustrasi akhlak mulia.',
        'Bertindak sebagai tutor sebaya mendampingi teman sekelompok yang masih berlatih melafalkan huruf Arab Asmaulhusna.',
        'Menuliskan catatan jurnal pembiasaan kebaikan harian selama satu pekan di rumah bersama orang tua.',
        'Menyajikan cerita singkat inspiratif tentang keteladanan anak saleh pada kegiatan pembiasaan pagi kelas.',
      ],
      pelaksanaan:
        'Dilaksanakan melalui penugasan mandiri terstruktur atau proyek literasi pada waktu khusus tanpa membebani murid, disertai apresiasi bintang prestasi dan sertifikat penghargaan kelas.',
    },
    programRemedial: {
      sasaran: 'Murid yang belum mencapai Kriteria Ketercapaian Tujuan Pembelajaran (nilai < 75).',
      tujuan: 'Membantu murid menuntaskan kompetensi inti berupa pelafalan, penguasaan arti lima Asmaulhusna, serta identifikasi contoh perilaku sederhananya.',
      kegiatan: [
        'Bimbingan individual atau kelompok kecil (3–5 murid) dengan metode talqin pelafalan perlahan huruf demi huruf.',
        'Permainan kartu bergambar untuk memasangkan lafaz Arab Asmaulhusna dengan arti Bahasa Indonesia secara bertahap.',
        'Menghubungkan contoh gambar perilaku baik sehari-hari dengan sifat Al-Malik, Al-Aziz, Al-Quddus, As-Salam, dan Al-Mu’min.',
        'Latihan menjawab ulang soal evaluasi inti menggunakan kalimat petunjuk yang disederhanakan dan pendampingan langkah demi langkah.',
        'Pemberian umpan balik positif serta penguatan motivasi atas setiap kemajuan kecil yang dicapai murid.',
      ],
      pelaksanaan:
        'Dilaksanakan di luar jam pelajaran inti atau pada sesi bimbingan khusus terprogram selama 20–30 menit hingga murid mampu melafalkan dan memahami arti lima Asmaulhusna minimal pada kategori Cakap (nilai ≥ 75).',
    },
    kolomRekap: ['No', 'Nama Murid', 'Nilai Awal', 'Jenis Layanan (Remedial/Pengayaan)', 'Bentuk Kegiatan', 'Nilai Akhir & Ket.'],
  },
  lampiran10GlosariumPustaka: {
    glosarium: [
      { istilah: 'Asmaulhusna', penjelasan: 'Nama-nama Allah Swt. yang paling baik, indah, lagi agung yang berjumlah 99 dalam Al-Qur’an dan Hadis.' },
      { istilah: 'Al-Malik', penjelasan: 'Nama Allah Swt. yang berarti Maha Raja, Penguasa tunggal seluruh alam semesta.' },
      { istilah: 'Al-Aziz', penjelasan: 'Nama Allah Swt. yang berarti Maha Mulia, Maha Perkasa, dan tidak terkalahkan.' },
      { istilah: 'Al-Quddus', penjelasan: 'Nama Allah Swt. yang berarti Maha Suci dari segala sifat kekurangan dan keburukan.' },
      { istilah: 'As-Salam', penjelasan: 'Nama Allah Swt. yang berarti Maha Sejahtera dan Maha Pemberi Keselamatan serta Kedamaian.' },
      { istilah: 'Al-Mu’min', penjelasan: 'Nama Allah Swt. yang berarti Maha Pemberi Keamanan kepada seluruh makhluk-Nya.' },
      { istilah: 'Dalil Naqli', penjelasan: 'Landasan hukum atau keterangan ajaran Islam yang bersumber langsung dari Al-Qur’an dan Hadis Nabi Muhammad saw.' },
      { istilah: 'Tartil', penjelasan: 'Membaca Al-Qur’an secara perlahan, jelas, dan tepat sesuai kaidah ilmu tajwid serta makhraj huruf.' },
      { istilah: 'Deep Learning', penjelasan: 'Pendekatan pembelajaran mendalam yang memadukan kesadaran penuh (mindful), kebermaknaan (meaningful), dan kegembiraan (joyful).' },
      { istilah: 'Alur Tujuan Pembelajaran (ATP)', penjelasan: 'Rangkaian tujuan pembelajaran yang tersusun secara sistematis dan logis dari awal hingga akhir fase/pertemuan.' },
      { istilah: 'KKTP', penjelasan: 'Kriteria Ketercapaian Tujuan Pembelajaran sebagai tolok ukur ketercapaian kompetensi murid pada Kurikulum Merdeka.' },
    ],
    daftarPustaka: [
      'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI. (2023). Pendidikan Agama Islam dan Budi Pekerti untuk SD/MI Kelas IV (Edisi Revisi). Jakarta: Pusat Perbukuan.',
      'Kementerian Agama Republik Indonesia. (2022). Keputusan Menteri Agama (KMA) Nomor 347 Tahun 2022 tentang Pedoman Implementasi Kurikulum Merdeka pada Madrasah.',
      'Kementerian Agama Republik Indonesia. (2019). Al-Qur’an dan Terjemahannya (Edisi Penyempurnaan). Jakarta: Lajnah Pentashihan Mushaf Al-Qur’an.',
      'Badan Standar, Kurikulum, dan Asesmen Pendidikan. (2024). Panduan Pembelajaran dan Asesmen Pendidikan Anak Usia Dini, Pendidikan Dasar, dan Menengah. Jakarta: Kemendikbudristek.',
      'Shihab, M. Quraish. (2018). Menyingkap Tabir Ilahi: Asma al-Husna dalam Perspektif Al-Qur’an. Tangerang: Lentera Hati.',
    ],
    catatanPengesahan:
      'Modul Ajar, LKPD, dan sepuluh perangkat lampiran ini telah disusun sesuai capaian pembelajaran Kurikulum Merdeka jenjang SD/MI serta disahkan untuk digunakan dalam kegiatan pembelajaran.',
  },
};

export function getPerMeetingAlokasi(_kelas?: string): string {
  const jp = 2;
  return `${jp} JP × 35 Menit (${jp * 35} Menit)`;
}

function buildArabicTopicAssets(materiPokok: string, kelas: string) {
  const low = materiPokok.toLowerCase();
  if (low.includes('ta‘aruf') || low.includes('taaruf') || low.includes('perkenalan')) {
    return {
      sumber: `Teks Hiwar Dasar (${materiPokok})`,
      teksArab:
        'اَلسَّلَامُ عَلَيْكُمْ! اِسْمِيْ أَحْمَدُ، أَنَا تِلْمِيْذٌ فِي الْمَدْرَسَةِ الاِبْتِدَائِيَّةِ. مَا اسْمُكَ؟ وَمِنْ أَيْنَ أَنْتَ؟',
      transliterasi:
        'As-salāmu ‘alaikum! Ismī Aḥmad, anā tilmīżun fil-madrasatil-ibtidā’iyyah. Masmuka? Wa min aina anta?',
      terjemahan:
        'Semoga keselamatan tercurah untukmu! Namaku Ahmad, aku seorang murid di Madrasah Ibtidaiyah. Siapa namamu? Dan dari mana asalmu?',
      mufradat: [
        'اِسْمِيْ (Ismī): Namaku — digunakan untuk memperkenalkan nama diri sendiri.',
        'مَا اسْمُكَ؟ / مَا اسْمُكِ؟ (Masmuka / Masmuki?): Siapa namamu? (laki-laki / perempuan).',
        'تِلْمِيْذٌ / تِلْمِيْذَةٌ (Tilmīżun / Tilmīżatun): Murid laki-laki / murid perempuan.',
        'مِنْ أَيْنَ أَنْتَ؟ (Min aina anta?): Dari mana asalmu? — dijawab dengan أَنَا مِنْ ... (Anā min ...).',
      ],
      pg: [
        {
          nomor: 1,
          pertanyaan: 'Arti dari ungkapan bahasa Arab "اِسْمِيْ فَاطِمَةُ" (Ismī Fāṭimah) adalah ....',
          pilihan: ['A. Rumahku di kota', 'B. Namaku Fatimah', 'C. Aku murid baru', 'D. Selamat pagi'],
          kunciJawaban: 'B',
        },
        {
          nomor: 2,
          pertanyaan: 'Kata "تِلْمِيْذٌ" (tilmīżun) memiliki arti ....',
          pilihan: ['A. Guru laki-laki', 'B. Murid laki-laki', 'C. Kepala madrasah', 'D. Orang tua'],
          kunciJawaban: 'B',
        },
        {
          nomor: 3,
          pertanyaan: 'Jika ingin menanyakan nama teman perempuan dalam bahasa Arab, kalimat yang tepat adalah ....',
          pilihan: ['A. مَا اسْمُكِ؟', 'B. مَا اسْمُهُ؟', 'C. كَيْفَ حَالُكَ؟', 'D. مِنْ أَيْنَ هُوَ؟'],
          kunciJawaban: 'A',
        },
        {
          nomor: 4,
          pertanyaan: 'Jawaban yang paling tepat untuk pertanyaan "كَيْفَ حَالُكَ؟" (Bagaimana kabarmu?) adalah ....',
          pilihan: [
            'A. أَنَا تِلْمِيْذٌ',
            'B. اَلْحَمْدُ لِلّٰهِ بِخَيْرٍ',
            'C. اِسْمِيْ حَسَنٌ',
            'D. مَعَ السَّلَامَةِ',
          ],
          kunciJawaban: 'B',
        },
        {
          nomor: 5,
          pertanyaan: 'Ungkapan "صَبَاحُ الْخَيْرِ" (Ṣabāḥul-khair) diucapkan saat menyapa teman pada waktu ....',
          pilihan: ['A. Pagi hari', 'B. Tengah malam', 'C. Sore hari', 'D. Waktu tidur'],
          kunciJawaban: 'A',
        },
      ],
      uraian: [
        {
          nomor: 1,
          pertanyaan: 'Tuliskan terjemahan kalimat berikut ke dalam Bahasa Indonesia: "أَنَا تِلْمِيْذَةٌ فِي الصَّفِّ الأَوَّلِ"!',
          pedomanJawaban: 'Aku seorang murid perempuan di kelas satu.',
          skorMaks: 10,
        },
        {
          nomor: 2,
          pertanyaan: 'Lengkapilah dialog singkat berikut: A: مَا اسْمُكَ؟  —  B: ..............................',
          pedomanJawaban: 'اِسْمِيْ ... (diikuti nama diri murid dalam huruf Arab atau transliterasi yang tepat).',
          skorMaks: 10,
        },
        {
          nomor: 3,
          pertanyaan: 'Mengapa saat berkenalan dalam bahasa Arab kita dianjurkan mengawali dengan salam dan wajah yang ramah?',
          pedomanJawaban: 'Karena salam adalah doa keselamatan dan wujud adab Islami untuk menumbuhkan keakraban dengan teman baru.',
          skorMaks: 10,
        },
      ],
    };
  }

  return {
    sumber: `Teks Hiwar & Qira’ah Utama (${materiPokok})`,
    teksArab:
      'أَهْلًا وَسَهْلًا يَا أَصْدِقَائِيْ! نَحْنُ نَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ بِسُرُوْرٍ وَنَشَاطٍ فِي الْمَدْرَسَةِ الاِبْتِدَائِيَّةِ.',
    transliterasi:
      'Ahlan wa sahlan yā aṣdiqā’ī! Naḥnu nata‘allamul-lughatal-‘arabiyyata bisurūrin wa nasyāṭin fil-madrasatil-ibtidā’iyyah.',
    terjemahan:
      `Selamat datang wahai teman-temanku! Kita belajar Bahasa Arab (${materiPokok}) dengan gembira dan penuh semangat di Madrasah Ibtidaiyah.`,
    mufradat: [
      `اَلْمُفْرَدَاتُ (Al-Mufradāt): Kosakata inti berharakat lengkap terkait topik "${materiPokok}" untuk ${kelas}.`,
      'اَلْحِوَارُ (Al-Ḥiwār): Percakapan dua arah sederhana menggunakan kata tanya مَا (apa), مَنْ (siapa), dan أَيْنَ (di mana).',
      'اِسْمُ الإِشَارَةِ (Ismul-Isyārah): Kata tunjuk هٰذَا (ini lk.) dan هٰذِهِ (ini pr.) dalam menyusun kalimat sederhana.',
      'اَلضَّمِيْرُ (Aḍ-Ḍamīr): Kata ganti orang seperti أَنَا (saya), أَنْتَ/أَنْتِ (kamu), هُوَ/هِيَ (dia) sesuai konteks kalimat.',
    ],
    pg: [
      {
        nomor: 1,
        pertanyaan: `Fokus utama keterampilan membaca teks Arab berharakat pada topik "${materiPokok}" disebut ....`,
        pilihan: ['A. Qira’ah', 'B. Kitabah', 'C. Istima’', 'D. Imla’'],
        kunciJawaban: 'A',
      },
      {
        nomor: 2,
        pertanyaan: 'Keterampilan menyimak bunyi huruf dan kosakata Arab yang diucapkan guru disebut ....',
        pilihan: ['A. Kalam', 'B. Istima’', 'C. Kitabah', 'D. Tarkib'],
        kunciJawaban: 'B',
      },
      {
        nomor: 3,
        pertanyaan: 'Kata tunjuk Arab untuk benda tunggal yang berbentuk mudzakkar (laki-laki) adalah ....',
        pilihan: ['A. هٰذَا', 'B. هٰذِهِ', 'C. تِلْكَ', 'D. نَحْنُ'],
        kunciJawaban: 'A',
      },
      {
        nomor: 4,
        pertanyaan: 'Ungkapan sapaan yang berarti "Selamat datang" dalam bahasa Arab adalah ....',
        pilihan: ['A. مَعَ السَّلَامَةِ', 'B. أَهْلًا وَسَهْلًا', 'C. شُكْرًا جَزِيْلًا', 'D. عَفْوًا'],
        kunciJawaban: 'B',
      },
      {
        nomor: 5,
        pertanyaan: 'Tujuan utama mempelajari tarkib (pola kalimat) sederhana di kelas MI adalah agar murid mampu ....',
        pilihan: [
          'A. Menghafal kamus tebal',
          'B. Menyusun kalimat pendek dan dialog dengan benar',
          'C. Menulis tanpa harakat sejak awal',
          'D. Menghindari percakapan di kelas',
        ],
        kunciJawaban: 'B',
      },
    ],
    uraian: [
      {
        nomor: 1,
        pertanyaan: `Tuliskan 3 kosakata (mufradat) Bahasa Arab lengkap dengan harakat dan artinya sesuai topik "${materiPokok}"!`,
        pedomanJawaban: 'Tiga mufradat relevan dengan materi ajar yang ditulis tepat harakat dan arti Bahasa Indonesianya.',
        skorMaks: 10,
      },
      {
        nomor: 2,
        pertanyaan: 'Buatlah satu contoh kalimat tanya jawab (hiwar) singkat Bahasa Arab menggunakan kata tunjuk هٰذَا atau هٰذِهِ!',
        pedomanJawaban: 'Contoh: مَا هٰذَا؟ — هٰذَا كِتَابٌ (Apa ini? — Ini buku) atau kalimat sesuai topik ajar.',
        skorMaks: 10,
      },
      {
        nomor: 3,
        pertanyaan: 'Bagaimana caramu membiasakan diri berani berbicara Bahasa Arab bersama teman di madrasah?',
        pedomanJawaban: 'Mengawali sapaan berbahasa Arab setiap pagi, rutin mengulang kartu mufradat, dan berlatih dialog berpasangan tanpa malu.',
        skorMaks: 10,
      },
    ],
  };
}

export function buildSubjectAwareModuleTemplate(input: ModuleFormInput): GeneratedModuleContent {
  const profile = getSubjectProfile(input.mapel);
  const isDefaultAsmaulhusna =
    profile.key === 'pai' &&
    input.materiPokok.toLowerCase().includes('asmaulhusna') &&
    input.materiPokok.toLowerCase().includes('al-malik');

  const meetingCount = input.pertemuanCount || 2;
  const perMeetingAlokasi = getPerMeetingAlokasi(input.kelas);
  const semText = input.semester === '1' ? 'Ganjil' : 'Genap';

  const makeMeetings = (
    specs: {
      judul: string;
      tujuan: string;
      pendahuluan: string[];
      memahami: string[];
      mengaplikasikan: string[];
      refleksiInti: string[];
      penutup: string[];
    }[],
  ) =>
    Array.from({ length: meetingCount }, (_, idx) => {
      const spec = specs[idx] || specs[specs.length - 1];
      return {
        pertemuanKe: idx + 1,
        judulPertemuan: spec.judul,
        alokasiWaktu: perMeetingAlokasi,
        tujuanKhusus: spec.tujuan,
        pendahuluan: [...STANDARD_PENDAHULUAN_STEPS],
        memahami: spec.memahami,
        mengaplikasikan: spec.mengaplikasikan,
        refleksiInti: spec.refleksiInti,
        penutup: spec.penutup,
      };
    });

  if (isDefaultAsmaulhusna) {
    const baseMeetings = DEFAULT_SD_MI_MODULE_CONTENT.pengalamanBelajar.pertemuanList;
    const thirdMeeting = {
      pertemuanKe: 3,
      judulPertemuan: 'Penguatan Hafalan, Praktik Roleplay & Evaluasi Akhir',
      alokasiWaktu: perMeetingAlokasi,
      tujuanKhusus: `Murid mampu mendemonstrasikan keteladanan Asmaulhusna melalui simulasi peran dan menyelesaikan evaluasi sumatif dengan jujur.`,
      pendahuluan: [...STANDARD_PENDAHULUAN_STEPS],
      memahami: [
        'Murid menelaah skenario situasi sehari-hari di kelas yang berkaitan dengan sifat Al-Malik, Al-Aziz, Al-Quddus, As-Salam, dan Al-Mu’min.',
        'Murid mengidentifikasi sikap terbaik yang mencerminkan keteladanan setiap Asmaulhusna.',
      ],
      mengaplikasikan: [
        'Murid mempraktikkan bermain peran (roleplay) secara berkelompok tentang menjaga kedamaian, kejujuran, dan kebersihan kelas.',
        'Murid mengerjakan evaluasi sumatif secara mandiri dan jujur.',
      ],
      refleksiInti: [
        'Murid menyampaikan kesan dan pembelajaran paling bermakna sepanjang 3 pertemuan.',
        'Murid saling memberikan apresiasi positif antarteman.',
      ],
      penutup: [
        'Murid menyimak umpan balik penguatan dari guru serta rencana tindak lanjut pengayaan/remedial.',
        'Murid membaca doa penutup majelis dan menjawab salam guru.',
      ],
    };
    const mergedMeetings = [...baseMeetings, thirdMeeting].slice(0, meetingCount).map((m, i) => ({
      ...m,
      pertemuanKe: i + 1,
      alokasiWaktu: perMeetingAlokasi,
    }));
    const mergedLkpd = [
      ...DEFAULT_SD_MI_MODULE_CONTENT.lampiran8Lkpd.tugasPerPertemuan,
      {
        nomor: 3,
        judulAktivitas: 'Pertemuan 3 — Simulasi Peran & Komitmen Harian Murid',
        instruksi: 'Tuliskan hasil refleksi praktik bermain peran dan komitmen akhlakmu selama sepekan secara jujur!',
        daftarSoal: [
          'Peran akhlak Asmaulhusna apa yang paling berkesan saat dipraktikkan bersama kelompokmu? Jelaskan alasannya!',
          'Tuliskan 3 kebiasaan baik di sekolah dan rumah yang menunjukkan keteladanan sifat Al-Quddus dan As-Salam!',
          'Bagaimana sikapmu apabila melihat teman yang belum lancar menghafalkan Asmaulhusna?',
          'Berikan penilaian jujur atas kekompakan dan kerja sama kelompokmu hari ini!',
        ],
        catatanJawaban: 'Serahkan lembar catatan komitmen kepada guru dan mintalah paraf orang tua sebagai pemantauan pembiasaan di rumah.',
      },
    ].slice(0, meetingCount);

    const resolvedTp = parseModuleLines(
      input.tujuanPembelajaran,
      DEFAULT_SD_MI_MODULE_CONTENT.desainPembelajaran.tujuanPembelajaran,
    );
    const resolvedAtp = parseModuleLines(
      input.alurTujuanPembelajaran,
      getSuggestedAtpList(
        input.mapel,
        input.fase,
        input.kelas,
        input.semester,
        meetingCount,
        input.materiPokok,
      ),
    );
    const content: GeneratedModuleContent = {
      ...DEFAULT_SD_MI_MODULE_CONTENT,
      desainPembelajaran: {
        ...DEFAULT_SD_MI_MODULE_CONTENT.desainPembelajaran,
        tujuanPembelajaran: resolvedTp,
        alurTujuanPembelajaran: resolvedAtp,
      },
      pengalamanBelajar: { pertemuanList: mergedMeetings },
      lampiran8Lkpd: {
        ...DEFAULT_SD_MI_MODULE_CONTENT.lampiran8Lkpd,
        tugasPerPertemuan: mergedLkpd,
      },
    };
    return {
      ...content,
      kktp: buildAutoKktpFromModule(input, content),
    };
  }

  const suggestedTpList = getSuggestedTujuanPembelajaranList(
    input.mapel,
    input.kelas,
    input.materiPokok,
    input.jenjang,
  );
  const resolvedTpList = parseModuleLines(input.tujuanPembelajaran, suggestedTpList);
  const suggestedAtpList = getSuggestedAtpList(
    input.mapel,
    input.fase,
    input.kelas,
    input.semester,
    meetingCount,
    input.materiPokok,
  );
  const resolvedAtpList = parseModuleLines(input.alurTujuanPembelajaran, suggestedAtpList);

  if (profile.key === 'bahasa-arab') {
    const ar = buildArabicTopicAssets(input.materiPokok, input.kelas);
    const content: GeneratedModuleContent = {
      desainPembelajaran: {
        tujuanPembelajaran: resolvedTpList,
        alurTujuanPembelajaran: resolvedAtpList,
        pemahamanBermakna: `Menguasai kosakata dan ungkapan komunikatif Bahasa Arab pada topik "${input.materiPokok}" membiasakan murid ${input.kelas} MI berkomunikasi secara santun, mencintai bahasa Al-Qur’an, serta terampil dalam keterampilan Istima’, Kalam, Qira’ah, dan Kitabah.`,
        pertanyaanPemantik: [
          `Kosakata Bahasa Arab apa saja yang pernah kamu dengar terkait topik "${input.materiPokok}"?`,
          `Bagaimana cara menyapa dan bertanya dengan sopan menggunakan Bahasa Arab kepada teman di madrasah?`,
          `Mengapa harakat sangat penting saat kita membaca dan menulis kata dalam Bahasa Arab?`,
        ],
        kemitraanPembelajaran: `Murid berpasangan (peer dialogue) dan berkelompok kecil dalam praktik hiwar, dibantu guru Bahasa Arab MI serta pendampingan mengulang mufradat di rumah bersama orang tua.`,
        lingkunganPembelajaran: `Ruang kelas ${input.jenjang} yang kaya label benda berbahasa Arab, kartu mufradat bergambar, serta suasana belajar yang aktif, santun, dan menyenangkan.`,
        pemanfaatanDigital: `Audio pelafalan mufradat & hiwar penutur Arab, kartu flash interaktif, papan permainan mencocokkan kata Arab-Indonesia, dan kuis gamifikasi kelas.`,
      },
      pengalamanBelajar: {
        pertemuanList: makeMeetings([
          {
            judul: `Istima’ & Mufradat: Mengenal Kosakata "${input.materiPokok}"`,
            tujuan: `Murid mampu menyimak, melafalkan, dan memahami arti kosakata inti Bahasa Arab pada topik "${input.materiPokok}".`,
            pendahuluan: [
              'Murid menjawab sapaan berbahasa Arab dari guru ("As-salāmu ‘alaikum, ṣabāḥul-khair") serta berdoa bersama sebelum belajar.',
              `Murid menyimak apersepsi guru melalui gambar/benda nyata terkait topik "${input.materiPokok}".`,
              'Murid menyimak tujuan belajar serta target penguasaan mufradat pada pertemuan ini.',
            ],
            memahami: [
              `Murid menyimak pelafalan mufradat Bahasa Arab berharakat topik "${input.materiPokok}" yang dicontohkan guru maupun audio.`,
              'Murid menirukan pelafalan secara klasikal, kelompok, dan berpasangan dengan memperhatikan panjang-pendek harakat dan makhraj huruf.',
              'Murid mengamati tulisan Arab dan mencocokkan arti kata menggunakan kartu flash bergambar.',
            ],
            mengaplikasikan: [
              'Murid bermain tebak arti dan memasangkan kartu lafaz Arab dengan artinya secara berkelompok.',
              'Murid berlatih menyalin 5 mufradat inti berharakat lengkap secara rapi di LKPD.',
            ],
            refleksiInti: [
              'Murid melantunkan yel/lagu hafalan mufradat secara bersama-sama dengan gembira.',
              'Murid memberikan apresiasi kepada teman yang paling tepat pelafalannya.',
            ],
            penutup: [
              'Murid menyimpulkan kosakata baru yang telah dikuasai bersama guru.',
              'Murid menerima tugas mengulang 5 mufradat di rumah, membaca doa penutup, dan menjawab salam.',
            ],
          },
          {
            judul: `Kalam, Qira’ah & Kitabah: Hiwar dan Kalimat "${input.materiPokok}"`,
            tujuan: `Murid mampu mempraktikkan dialog pendek (hiwar), membaca qira’ah berharakat, dan menulis kalimat sederhana.`,
            pendahuluan: [
              'Murid menjawab salam guru dan melakukan tebak cepat (murajaah) mufradat pertemuan pertama.',
              'Murid mengamati contoh percakapan singkat yang ditampilkan guru.',
              'Murid membentuk pasangan belajar untuk latihan kalam dan membaca teks.',
            ],
            memahami: [
              'Murid membaca teks hiwar/qira’ah berharakat secara bergantian dengan intonasi tanya dan jawab yang tepat.',
              'Murid mengidentifikasi pola kalimat sederhana (tarkib dasar sesuai kelas) pada teks bacaan.',
            ],
            mengaplikasikan: [
              'Murid mempraktikkan dialog (hiwar) singkat di depan kelas secara berpasangan penuh percaya diri.',
              'Murid mengerjakan latihan melengkapi dialog rumpang dan menyusun kata acak (tartibul kalimat) pada LKPD.',
            ],
            refleksiInti: [
              'Murid menampilkan dialog terbaik dan menerima umpan balik santun dari teman serta guru.',
              'Murid menuliskan refleksi kata atau kalimat Arab favorit yang sudah berhasil dikuasai.',
            ],
            penutup: [
              'Murid mengerjakan evaluasi akhir Bahasa Arab secara jujur dan mandiri.',
              'Murid berdoa bersama dan menjawab salam penutup guru dalam Bahasa Arab ("Ilal-liqā’").',
            ],
          },
          {
            judul: `Penguatan Tarkib, Proyek Kartu Bahasa & Evaluasi Sumatif`,
            tujuan: `Murid mampu menyusun kalimat sederhana secara tertulis (kitabah) dan menyelesaikan evaluasi sumatif dengan tuntas.`,
            pendahuluan: [
              'Murid menjawab sapaan Bahasa Arab guru dan melakukan permainan sambung kata mufradat.',
              'Murid menyimak arahan proyek mini pembuatan kartu kata/dialog bergambar dan evaluasi sumatif.',
              'Murid menyiapkan alat tulis serta lembar LKPD pertemuan ketiga.',
            ],
            memahami: [
              'Murid menelaah kembali penggunaan kata tunjuk/kata ganti atau pola kalimat sederhana pada materi.',
              'Murid menemukan kesalahan penulisan harakat pada contoh kalimat untuk diperbaiki bersama.',
            ],
            mengaplikasikan: [
              'Murid membuat kartu kamus mini/poster kalimat Bahasa Arab berharakat lengkap secara berkelompok.',
              'Murid mengerjakan soal sumatif materi dengan tertib dan teliti.',
            ],
            refleksiInti: [
              'Murid memamerkan kartu kamus mini di sudut kelas dan saling membaca karya teman.',
              'Murid menyampaikan perasaan selama belajar Bahasa Arab.',
            ],
            penutup: [
              'Murid menyimak penguatan guru dan tindak lanjut pengayaan/remedial.',
              'Murid membaca hamdalah bersama dan menjawab salam penutup.',
            ],
          },
        ]),
      },
      asesmenRingkasan: {
        diagnostik: `Pemetaan kesiapan mengenal huruf hijaiyah berharakat serta kosakata awal Bahasa Arab murid ${input.kelas} untuk topik "${input.materiPokok}".`,
        formatif: `Observasi keaktifan istima’ dan praktik hiwar (kalam), ketepatan membaca teks berharakat (qira’ah), serta kerapian menyalin kata Arab (kitabah).`,
        sumatif: `Tes tertulis (Pilihan Ganda mufradat/hiwar/qira’ah dan Uraian menulis kalimat Arab sederhana) serta penilaian karya kartu kosakata.`,
      },
      lampiran1Diagnostik: {
        pengantar: `Asesmen diagnostik dilaksanakan selama 15 menit pada awal pembelajaran Bahasa Arab ${input.kelas} MI untuk memetakan kemampuan dasar mengenal huruf hijaiyah berharakat, kepekaan menyimak bunyi ujaran Arab, gaya belajar murid, serta kesiapan awal pada topik "${input.materiPokok}". Hasil asesmen menjadi dasar penentuan pasangan dialog dan pendampingan baca-tulis Arab berdiferensiasi.`,
        instrumenNonKognitif: [
          'Apakah kamu merasa senang dan bersemangat saat belajar Bahasa Arab hari ini? (Sangat Senang / Tenang / Perlu Semangat)',
          'Kegiatan belajar Bahasa Arab mana yang paling kamu sukai? (Menyanyi kosakata, permainan kartu kata bergambar, menyimak audio, atau praktik dialog berpasangan)',
          'Apakah kamu sudah terbiasa membaca Iqra’, Al-Qur’an, atau tulisan Arab berharakat di rumah bersama orang tua?',
          'Bagian mana yang paling menantang bagimu: melafalkan kata Arab, menghafal artinya, atau menulis dari kanan ke kiri?',
          'Siapa teman di kelas yang paling nyaman diajak berlatih percakapan (hiwar) secara berpasangan?',
        ],
        instrumenKognitif: [
          `Sebutkan 2–3 kosakata (mufradat) Bahasa Arab yang sudah kamu ketahui terkait topik "${input.materiPokok}"!`,
          'Bacalah lafaz berharakat berikut secara perlahan: أَهْلًا وَسَهْلًا – اِسْمِيْ – مَدْرَسَةٌ – كِتَابٌ. Apakah seluruh huruf dan harakatnya terbaca jelas?',
          'Tuliskan kembali kata "كِتَابٌ" (kitābun) dan "قَلَمٌ" (qalamun) dari arah kanan ke kiri dengan harakat lengkap dan rapi!',
          'Jika temanmu menyapa dengan ucapan "صَبَاحُ الْخَيْرِ" (Ṣabāḥul-khair) pada pagi hari, bagaimana ungkapan jawaban yang tepat?',
          'Sebutkan perbedaan fungsi harakat fathah (ـَ), kasrah (ـِ), dan dammah (ـُ) saat melafalkan kosakata Arab!',
        ],
        tindakLanjutPemetaan:
          'Berdasarkan hasil asesmen diagnostik, guru mengelompokkan layanan pendampingan menjadi tiga tingkat kesiapan: (1) Murid yang masih membutuhkan bimbingan membaca huruf hijaiyah bersambung dibantu dengan kartu baca bertahap dan latihan menebalkan huruf; (2) Murid dengan kesiapan sedang dilatih menyimak audio dan mencocokkan mufradat bergambar bersama pasangan; (3) Murid yang sudah mahir diarahkan menjadi tutor sebaya serta memperoleh pengayaan menyusun kalimat dialog sederhana.',
      },
      lampiran2PenilaianSikap: {
        pengantar: `Penilaian non-tes dilakukan melalui observasi langsung terhadap sikap religius, kesantunan berbahasa, keberanian berkomunikasi, dan kerja sama murid selama pembelajaran Bahasa Arab MI (${input.kelas} Semester ${input.semester}). Rubrik ini selaras dengan Dimensi Profil Lulusan dan Profil Pelajar Rahmatan lil Alamin (Ta’addub, Tasamuh, Qudwah).`,
        aspekSikap: [
          {
            aspek: 'Adab & Antusiasme Berdoa (Ta’addub)',
            indikator: 'Menjawab salam Bahasa Arab dengan santun serta berdoa sebelum dan sesudah belajar dengan khusyuk.',
            skor4: 'Selalu menjawab salam Arab, berdoa khusyuk, dan bersikap sangat santun kepada guru serta teman tanpa diingatkan.',
            skor3: 'Sering berdoa tertib dan menyapa dengan sopan selama kegiatan pembelajaran berlangsung.',
            skor2: 'Menjawab salam atau berdoa dengan tertib setelah sesekali diingatkan oleh guru.',
            skor1: 'Belum menunjukkan kekhusyukan berdoa dan masih perlu bimbingan adab belajar secara intensif.',
          },
          {
            aspek: 'Percaya Diri & Santun Berbicara (Kalam)',
            indikator: 'Berani mencoba melafalkan mufradat dan praktik dialog tanpa mengejek kesalahan teman.',
            skor4: 'Sangat percaya diri mempraktikkan hiwar dengan suara jelas serta aktif menyemangati teman dengan santun.',
            skor3: 'Berani berbicara sesuai giliran dan menghargai teman yang sedang praktik di depan kelas.',
            skor2: 'Mau berlatih berbicara apabila didampingi pasangan atau dibimbing langsung oleh guru.',
            skor1: 'Masih enggan berbicara dan memerlukan motivasi personal untuk melafalkan kosakata Arab.',
          },
          {
            aspek: 'Kolaborasi & Kepedulian (Gotong Royong)',
            indikator: 'Bekerja sama dalam permainan kartu mufradat dan menjaga kebersihan meja serta alat belajar.',
            skor4: 'Aktif berbagi peran dalam kelompok, sabar membantu teman membaca, dan menjaga kebersihan kelas.',
            skor3: 'Ikut berdiskusi kelompok dengan baik dan menjaga kerapian meja kerja.',
            skor2: 'Terlibat dalam diskusi kelompok hanya ketika diminta oleh guru atau ketua kelompok.',
            skor1: 'Kurang fokus saat kerja kelompok dan belum menunjukkan kepedulian terhadap tugas bersama.',
          },
          {
            aspek: 'Kemandirian & Ketelitian (Kitabah)',
            indikator: 'Mengerjakan tugas LKPD menyalin huruf Arab secara jujur, rapi, dan tepat waktu.',
            skor4: 'Menyelesaikan seluruh tugas tulisan Arab sangat rapi, berharakat lengkap, jujur, dan selesai tepat waktu.',
            skor3: 'Mengerjakan LKPD secara mandiri dan jujur dengan hasil tulisan yang cukup rapi.',
            skor2: 'Menyelesaikan sebagian tugas LKPD dan perlu sesekali diingatkan agar tetap fokus.',
            skor1: 'Tugas LKPD belum terselesaikan dan membutuhkan pendampingan menulis kata demi kata.',
          },
        ],
        jurnalObservasiKeterangan: `Guru mencatat kejadian menonjol (sikap teladan maupun perilaku yang perlu pembinaan) pada lembar observasi harian di atas. Perhitungan Nilai Sikap = (Jumlah Skor Perolehan ÷ 16) × 100 dengan kriteria Sangat Baik (86–100), Baik (75–85), Cukup (60–74), dan Perlu Bimbingan (<60) sebagai bahan laporan perkembangan karakter kepada wali murid.`,
      },
      lampiran3AsesmenFormatif: {
        pengantar: `Asesmen formatif Bahasa Arab MI (${input.kelas}) memantau perkembangan empat keterampilan kebahasaan (Maharah al-Lughah) secara autentik selama proses pembelajaran berlangsung: menyimak & pelafalan (Istima’), berbicara dialog (Kalam), membaca teks berharakat (Qira’ah), serta menulis kata/kalimat Arab (Kitabah). Umpan balik korektif diberikan segera dengan cara yang santun.`,
        rubrikPraktik: [
          {
            kriteria: 'Ketepatan Pelafalan & Makhraj (Istima’)',
            sangatBaik: 'Melafalkan seluruh mufradat dengan makhraj huruf dan panjang-pendek harakat sangat tepat serta fasih.',
            baik: 'Melafalkan sebagian besar mufradat dengan benar, hanya 1–2 kekeliruan ringan panjang-pendek.',
            cukup: 'Mampu melafalkan mufradat dasar dengan contoh pelafalan dan bimbingan langsung dari guru.',
            perluBimbingan: 'Masih kesulitan membedakan bunyi huruf dan harakat, memerlukan latihan talqin perlahan.',
          },
          {
            kriteria: 'Kelancaran Praktik Hiwar (Kalam)',
            sangatBaik: 'Mempraktikkan dialog berpasangan sangat lancar, intonasi tanya-jawab tepat, dan penuh percaya diri.',
            baik: 'Mempraktikkan dialog cukup lancar dengan sedikit jeda mengingat ungkapan sapaan/tanya.',
            cukup: 'Mampu berdialog singkat secara terbimbing sambil sesekali melihat kartu kata mufradat.',
            perluBimbingan: 'Belum berani merangkai kalimat dialog pendek dan perlu dibantu pengucapannya kata demi kata.',
          },
          {
            kriteria: 'Kefasihan Membaca Berharakat (Qira’ah)',
            sangatBaik: 'Membaca teks pendek berharakat dengan sangat lancar, jeda kalimat tepat, dan memahami isi bacaan.',
            baik: 'Membaca teks berharakat cukup lancar dan mampu menyebutkan sebagian besar informasi bacaan.',
            cukup: 'Membaca dengan mengeja perlahan kata demi kata serta perlu bantuan memahami isi kalimat.',
            perluBimbingan: 'Belum mampu menyambung bacaan huruf Arab berharakat secara mandiri.',
          },
          {
            kriteria: 'Kerapian Menulis Arab & Harakat (Kitabah)',
            sangatBaik: 'Tulisan Arab dari kanan ke kiri sangat rapi, penyambungan huruf tepat, dan harakat lengkap.',
            baik: 'Tulisan Arab rapi dan terbaca jelas dengan hanya 1–2 kekurangan harakat.',
            cukup: 'Tulisan Arab cukup terbaca namun bentuk penyambungan huruf dan harakat belum konsisten.',
            perluBimbingan: 'Masih kesulitan menyambung huruf hijaiyah dan menuliskan posisi harakat dengan benar.',
          },
        ],
        panduanPenilaianHarian:
          'Rumus Nilai Formatif Kebahasaan = (Total Skor Perolehan ÷ 16) × 100. Konversi Predikat: 86–100 (Sangat Baik), 75–85 (Baik), 60–74 (Cukup), dan <60 (Perlu Bimbingan). Murid dinyatakan tuntas keterampilan berbahasa apabila mencapai skor minimal 75 (kategori Baik).',
      },
      lampiran4AsesmenSumatif: {
        pengantar: `Asesmen sumatif Bahasa Arab MI dilaksanakan selama 35 menit pada akhir lingkup materi untuk mengukur penguasaan mufradat, pemahaman percakapan (hiwar), membaca pemahaman (qira’ah), serta keterampilan menulis kalimat sederhana pada materi "${input.materiPokok}".`,
        kisiKisi: [
          {
            no: 1,
            indikator: `Mengidentifikasi arti kosakata (mufradat) Bahasa Arab berharakat terkait topik "${input.materiPokok}".`,
            levelKognitif: 'C1 – C2 (Memahami)',
            bentukSoal: 'Pilihan Ganda (No. 1–2)',
          },
          {
            no: 2,
            indikator: 'Menentukan ungkapan sapaan dan kata ganti/kata tunjuk yang tepat dalam percakapan sederhana.',
            levelKognitif: 'C2 – C3 (Menerapkan)',
            bentukSoal: 'Pilihan Ganda (No. 3–4) & Uraian (No. 1)',
          },
          {
            no: 3,
            indikator: 'Menerapkan tujuan mempelajari struktur kalimat sederhana (tarkib) dan melengkapi dialog hiwar.',
            levelKognitif: 'C3 (Menerapkan)',
            bentukSoal: 'Pilihan Ganda (No. 5) & Uraian (No. 2)',
          },
          {
            no: 4,
            indikator: 'Menganalisis sikap pembiasaan komunikasi Bahasa Arab yang santun dan percaya diri di madrasah.',
            levelKognitif: 'C4 (Menganalisis / HOTS)',
            bentukSoal: 'Uraian HOTS (No. 3)',
          },
        ],
        soalPilihanGanda: ar.pg,
        soalUraian: ar.uraian,
        rumusNilaiAkhir:
          'Skor PG (5 soal × 10 = 50) + Skor Uraian (3 soal × 10 = 30) = Skor Maksimal 80. Nilai Akhir = (Total Skor Perolehan ÷ 80) × 100. Batas ketuntasan KKTP ≥ 75; murid dengan nilai < 75 mengikuti remedial penguatan mufradat dan yang ≥ 80 mengikuti pengayaan hiwar.',
      },
      lampiran5Refleksi: {
        pengantar: `Refleksi pembelajaran Bahasa Arab membantu guru dan murid ${input.kelas} MI mengevaluasi penguasaan kosakata, kelancaran membaca berharakat, keberanian berdialog, serta efektivitas media dan permainan bahasa di kelas.`,
        refleksiPesertaDidik: [
          `Kosakata (mufradat) Bahasa Arab mana dari topik "${input.materiPokok}" yang paling mudah kamu hafalkan dan ingat hari ini?`,
          'Bagian keterampilan mana yang paling kamu sukai: Istima’ (menyimak), Kalam (berbicara dialog), Qira’ah (membaca), atau Kitabah (menulis)?',
          'Satu kalimat sapaan atau ungkapan Bahasa Arab apa yang akan kamu praktikkan di madrasah dan rumah hari ini?',
          'Apakah kamu mengalami kesulitan dalam menyambung huruf Arab atau membaca harakat panjang-pendek?',
          'Usul kegiatan permainan Bahasa Arab apa yang ingin kamu coba pada pertemuan berikutnya bersama teman-teman?',
        ],
        refleksiPendidik: [
          'Apakah seluruh murid aktif menyimak dan berpartisipasi percaya diri dalam pelafalan mufradat serta praktik hiwar?',
          'Apakah penggunaan kartu mufradat bergambar dan dialog berpasangan efektif membantu murid memahami makna kata tanpa terjemahan kaku?',
          'Bagaimana ketuntasan kemampuan menulis Arab (kitabah) dari kanan ke kiri pada hasil LKPD murid hari ini?',
          'Murid mana saja yang sudah tuntas keempat maharah dan siapa yang masih memerlukan bimbingan membaca berharakat?',
          'Perbaikan media audio, kartu baca, atau variasi permainan bahasa apa yang perlu disiapkan untuk pertemuan berikutnya?',
        ],
        lembarUmpanBalikTeman: [
          'Teman pasangan saya melafalkan kosakata Arab dengan suara jelas dan sabar saat berlatih dialog.',
          'Teman saya mau saling menyimak dan mengoreksi bacaan/tulisan Arab dengan tutur kata yang sopan.',
          'Teman saya aktif bekerja sama dalam permainan kartu mufradat bergambar secara jujur dan adil.',
          'Kami menyelesaikan seluruh latihan LKPD tepat waktu dengan semangat saling mendukung.',
        ],
      },
      lampiran6MateriLengkap: {
        judulMateri: `Pendalaman Materi Bahasa Arab ${input.kelas} MI: ${input.materiPokok}`,
        dalilNaqli: {
          sumber: ar.sumber,
          teksArab: ar.teksArab,
          transliterasi: ar.transliterasi,
          terjemahan: ar.terjemahan,
        },
        uraianMendalam: [
          `Pembelajaran Bahasa Arab pada topik "${input.materiPokok}" di ${input.kelas} Semester ${semText} mengacu pada KMA Nomor 183 Tahun 2019 dan KMA Nomor 347 Tahun 2022 melalui pendekatan empat keterampilan berbahasa yang terpadu, yaitu Istima’ (menyimak), Kalam (berbicara), Qira’ah (membaca), dan Kitabah (menulis). Pengenalan kosakata (mufradat) diawali dengan membiasakan telinga murid menyimak bunyi ujaran guru secara berulang agar pelafalan makhraj dan harakat terbentuk secara alami.`,
          'Pada tahap keterampilan berbicara (Kalam) dan membaca (Qira’ah), murid dilatih menggunakan ungkapan sederhana dalam bentuk hiwar (percakapan berpasangan) maupun teks bacaan pendek berharakat lengkap. Struktur kalimat sederhana (tarkib dasar) seperti penggunaan kata tanya (مَا، مَنْ، أَيْنَ), kata tunjuk (هٰذَا/هٰذِهِ), atau kata ganti disesuaikan dengan situasi nyata di lingkungan kelas dan madrasah sehingga bermakna bagi anak.',
          'Pada tahap keterampilan menulis (Kitabah), murid dibimbing secara bertahap untuk menuliskan huruf hijaiyah dari arah kanan ke kiri dengan memperhatikan perubahan bentuk huruf di awal, tengah, dan akhir kata serta ketepatan harakatnya. Latihan menyalin kata, melengkapi dialog rumpang, dan menyusun kata acak membantu daya ingat murid menjadi lebih kuat.',
          'Lebih jauh, belajar Bahasa Arab di Madrasah Ibtidaiyah tidak semata menghafal arti kata secara pasif, melainkan menumbuhkan kecintaan terhadap bahasa Al-Qur’an dan hadis Nabi serta melatih keberanian murid menyapa, bertanya, dan berkomunikasi dengan adab Islami yang ramah dan santun.',
        ],
        tajwidAtauKonsepKunci: [
          ...ar.mufradat,
          'Kaedah Penulisan (Kitabah): Huruf Arab ditulis berurutan dari kanan ke kiri, memperhatikan huruf yang dapat disambung dan huruf pemutus (ا، د، ذ، ر، ز، و).',
        ],
        implementasiKehidupan: [
          'Membiasakan mengucapkan salam serta sapaan Bahasa Arab sederhana (ṣabāḥul-khair, ahlan wa sahlan, syukran) saat bertemu guru dan teman.',
          'Menempelkan label kosakata Arab berharakat pada benda-benda di kelas atau meja belajar di rumah untuk mempercepat hafalan.',
          'Berlatih dialog singkat dua sampai tiga kalimat bersama teman sebangku sebelum pelajaran Bahasa Arab dimulai.',
          'Membiasakan menulis tanggal, hari, dan judul catatan menggunakan tulisan Arab yang rapi dan lengkap harakatnya.',
          'Menunjukkan sikap santun, sabar, serta tidak menertawakan teman yang sedang belajar melafalkan kosakata Arab.',
          'Mengajak adik atau orang tua di rumah mengenal 2 kosakata Bahasa Arab baru setiap hari setelah belajar.',
        ],
      },
      lampiran7MediaDigital: {
        pengantar: `Media digital Bahasa Arab dipilih berdasarkan prinsip TPACK untuk melatih kepekaan menyimak (istima’), memperkaya visualisasi mufradat tanpa harus selalu menerjemahkan secara kaku, serta memotivasi murid ${input.kelas} MI berani berlatih berbicara dan membaca secara interaktif.`,
        daftarMedia: [
          {
            namaMedia: `Audio Pelafalan Mufradat & Hiwar "${input.materiPokok}"`,
            jenis: 'Media Audio Pembelajaran',
            kegunaanDalamKelas:
              'Memberikan model pelafalan makhraj huruf, panjang-pendek harakat, dan intonasi percakapan Arab yang akurat untuk ditirukan bersama murid.',
            tautanAtauSumber: 'Audio Guru / Bahan Ajar Digital Kemenag RI',
          },
          {
            namaMedia: 'Kartu Flash Bergambar Mufradat Arab (Canva / Slide)',
            jenis: 'Media Visual Grafis',
            kegunaanDalamKelas:
              'Menghubungkan ilustrasi gambar benda/situasi konkret dengan tulisan Arab berharakat besar guna permainan mencocokkan arti di kelas.',
            tautanAtauSumber: 'Slide Presentasi & Kartu Kata Kelas MI',
          },
          {
            namaMedia: 'Buku Digital Bahasa Arab MI (KMA 183 / Kemenag RI)',
            jenis: 'Buku Sekolah Elektronik (BSE)',
            kegunaanDalamKelas:
              'Menyediakan teks hiwar resmi, bacaan qira’ah berharakat, serta latihan tarkib terstruktur yang sesuai standar kurikulum madrasah.',
            tautanAtauSumber: 'https://sikurma.kemenag.go.id',
          },
          {
            namaMedia: 'Media Interaktif & Game Mencocokkan Mufradat',
            jenis: 'Evaluasi Gamifikasi',
            kegunaanDalamKelas:
              'Menguji penguasaan arti kosakata, melengkapi hiwar rumpang, dan latihan soal kuis Bahasa Arab secara langsung dan menyenangkan.',
            tautanAtauSumber: 'Media Interaktif Terintegrasi pada Modul Ajar',
          },
        ],
        panduanPemanfaatanAman:
          'Guru memandu pemutaran audio dan aktivitas layar di kelas (maksimal 20–30% waktu belajar) agar tetap seimbang dengan latihan pelafalan lisan berpasangan, permainan kartu kata cetak, serta latihan menulis huruf Arab secara manual di buku tulis. Pastikan perangkat bebas iklan dan siapkan kartu flash cetak sebagai cadangan apabila koneksi internet terganggu.',
      },
      lampiran8Lkpd: {
        judulLkpd: `Lembar Kerja Peserta Didik (LKPD) Bahasa Arab: ${input.materiPokok}`,
        pengantar: `LKPD Bahasa Arab ini disusun agar murid ${input.kelas} Semester ${semText} berlatih secara aktif menyalin kosakata berharakat (kitabah), melengkapi dialog percakapan (hiwar), membaca teks pendek (qira’ah), dan menerjemahkan kalimat sederhana dengan bimbingan guru.`,
        petunjukBelajar: [
          'Awali belajar dengan membaca Basmalah dan doa memohon kemudahan dalam memahami Bahasa Arab.',
          'Tulislah nama lengkap, kelas, dan nama pasangan/kelompok belajarmu pada kotak identitas yang tersedia.',
          'Perhatikan arah penulisan huruf Arab dari kanan ke kiri beserta kelengkapan harakat fathah, kasrah, dammah, sukun, dan tasydid.',
          'Berlatihlah mengucapkan setiap kata atau dialog dengan suara jelas dan santun bersama pasangan belajarmu.',
          'Periksa kembali ketepatan arti dan harakat tulisanmu sebelum lembar kerja dikumpulkan kepada guru.',
        ],
        tugasPerPertemuan: Array.from({ length: meetingCount }, (_, idx) => {
          if (idx === 0) {
            return {
              nomor: 1,
              judulAktivitas: `Pertemuan 1 — Mengenal Mufradat & Menulis Arab (${input.materiPokok})`,
              instruksi: 'Tuliskan kembali mufradat berharakat berikut dari kanan ke kiri dengan rapi, lalu tuliskan artinya dalam Bahasa Indonesia!',
              daftarSoal: [
                `Salin dan artikan 4 kosakata inti topik "${input.materiPokok}" yang telah dicontohkan guru di papan tulis!`,
                'Lingkari tanda harakat fathah, kasrah, dan dammah pada setiap kata yang baru kamu salin lalu bacakan keras-keras!',
                'Pasangkan 3 kata Bahasa Arab berikut dengan gambar atau makna Bahasa Indonesianya bersama teman sebangkumu!',
                'Tuliskan satu ungkapan sapaan Bahasa Arab yang paling mudah kamu ingat hari ini beserta artinya!',
              ],
              catatanJawaban: 'Tuliskan jawaban dari arah kanan ke kiri secara rapi dengan bentuk huruf sambung dan harakat yang jelas.',
            };
          }
          if (idx === 1) {
            return {
              nomor: 2,
              judulAktivitas: 'Pertemuan 2 — Melengkapi Hiwar & Menyusun Kalimat (Tarkib)',
              instruksi: 'Lengkapi percakapan rumpang berikut, susun kata acak menjadi kalimat benar, lalu praktikkan secara berpasangan!',
              daftarSoal: [
                'Lengkapilah dialog sapaan dan pertanyaan sederhana sesuai pola hiwar yang dipelajari pada buku ajar!',
                'Susunlah kata-kata acak berikut menjadi satu kalimat berita atau kalimat tanya Bahasa Arab yang bermakna!',
                'Terjemahkan 2 kalimat sederhana dari teks qira’ah ke dalam Bahasa Indonesia yang baik dan benar!',
                'Bacakan hasil dialog kelompokmu secara berpasangan di depan kelas dengan intonasi tanya dan jawab yang tepat!',
              ],
              catatanJawaban: 'Periksa kembali urutan kata (tarkib) dan kesesuaian kata tunjuk/kata ganti sebelum dipraktikkan di depan kelas.',
            };
          }
          return {
            nomor: 3,
            judulAktivitas: 'Pertemuan 3 — Proyek Kartu Kosakata & Pemahaman Qira’ah',
            instruksi: 'Bacalah teks pendek berharakat yang tersedia, jawab pertanyaannya, lalu buatlah kartu kamus mini bersama kelompokmu!',
            daftarSoal: [
              'Tuliskan 2 informasi penting yang kamu temukan dari teks bacaan (qira’ah) singkat di papan tulis/buku!',
              'Buatlah 1 kartu kalimat Bahasa Arab berharakat lengkap beserta terjemahan dan gambar ilustrasinya!',
              'Tuliskan 1 kalimat tanya jawab Bahasa Arab yang paling sering akan kamu gunakan bersama teman di madrasah!',
              'Berikan catatan apresiasi untuk kerja sama pasangan atau kelompokmu pada proyek kamus mini hari ini!',
            ],
            catatanJawaban: 'Kumpulkan kartu karya kelompok untuk dipajang di sudut literasi Bahasa Arab kelas dan dinilai guru.',
          };
        }),
        rubrikPenilaianLkpd:
          'Ketepatan Arti & Struktur Kalimat/Tarkib (40%): kebenaran terjemahan dan urutan kata; Kerapian Tulisan Arab & Kelengkapan Harakat (35%): tulisan kanan ke kiri dan huruf sambung tepat; Keaktifan Dialog & Kejujuran (25%): keberanian melafalkan dan kemandirian kerja. (KKTP ≥ 75).',
      },
      lampiran9PengayaanRemedial: {
        pengantar: `Program pengayaan dan remedial disusun sebagai layanan pembelajaran berdiferensiasi pada mata pelajaran Bahasa Arab ${input.kelas} MI. Setelah guru menganalisis ketepatan pelafalan, membaca qira’ah, menulis kitabah, serta nilai asesmen sumatif, murid diarahkan pada program pendampingan yang sesuai kebutuhannya.`,
        programPengayaan: {
          sasaran: 'Murid yang telah mencapai atau melampaui KKTP (nilai ≥ 75–80).',
          tujuan: 'Memperkaya perbendaharaan mufradat, mengasah kelancaran membaca teks Arab tanpa ragu, serta melatih penyusunan dialog kreatif.',
          kegiatan: [
            `Menghafalkan 5–6 kosakata tambahan yang berhubungan erat dengan topik "${input.materiPokok}".`,
            'Menulis teks percakapan singkat (4–6 baris) bersama pasangan lalu mempraktikkannya di depan kelas.',
            'Menjadi tutor sebaya membantu teman kelompok yang masih berlatih membaca huruf hijaiyah berharakat.',
            'Membuat kamus saku bergambar Bahasa Arab bertema kegiatan sehari-hari di madrasah.',
            'Menyampaikan sapaan pembuka berbahasa Arab saat apel pagi atau kegiatan kelas.',
          ],
          pelaksanaan: 'Dilaksanakan melalui penugasan kreatif terstruktur selama jam pembiasaan atau tugas rumah ringan tanpa membebani murid, disertai apresiasi bintang prestasi.',
        },
        programRemedial: {
          sasaran: 'Murid yang belum mencapai Kriteria Ketercapaian Tujuan Pembelajaran (nilai < 75).',
          tujuan: 'Membantu murid menguasai pelafalan mufradat inti, membaca kata berharakat sederhana, serta memahami arti kata kunci.',
          kegiatan: [
            'Pendampingan talqin pelafalan kosakata secara perlahan huruf demi huruf dalam kelompok kecil (3–5 murid).',
            'Permainan mencocokkan kartu mufradat bergambar dengan arti Bahasa Indonesia secara bertahap.',
            'Latihan menebalkan dan menyalin kata Arab berharakat sederhana dari arah kanan ke kiri.',
            'Latihan tanya jawab singkat dua baris dengan pengulangan intonasi bersama guru.',
            'Pemberian latihan ulang soal dasar menggunakan kalimat petunjuk yang disederhanakan dan motivasi positif.',
          ],
          pelaksanaan: 'Dilaksanakan pada jam penguatan khusus selama 20–30 menit hingga murid minimal mampu melafalkan, membaca, dan mengartikan kosakata inti dengan benar (nilai ≥ 75).',
        },
        kolomRekap: ['No', 'Nama Murid', 'Nilai Awal', 'Jenis Layanan (Remedial/Pengayaan)', 'Bentuk Kegiatan', 'Nilai Akhir & Ket.'],
      },
      lampiran10GlosariumPustaka: {
        glosarium: [
          { istilah: 'Mufradat (المُفْرَدَات)', penjelasan: 'Kosakata atau perbendaharaan kata bahasa Arab yang dipelajari pada setiap tema pembelajaran.' },
          { istilah: 'Istima’ (الاِسْتِمَاع)', penjelasan: 'Keterampilan menyimak dan memahami bunyi huruf, kata, serta ujaran lisan berbahasa Arab.' },
          { istilah: 'Kalam (الكَلَام)', penjelasan: 'Keterampilan berbicara atau menyampaikan gagasan secara lisan dalam percakapan Bahasa Arab.' },
          { istilah: 'Qira’ah (القِرَاءَة)', penjelasan: 'Keterampilan membaca teks Bahasa Arab dengan pelafalan, harakat, dan pemahaman makna yang tepat.' },
          { istilah: 'Kitabah (الكِتَابَة)', penjelasan: 'Keterampilan menulis huruf, kata, dan kalimat Bahasa Arab dari kanan ke kiri sesuai kaidah.' },
          { istilah: 'Hiwar (الحِوَار)', penjelasan: 'Percakapan atau dialog dua arah antarpenutur untuk melatih komunikasi aktif Bahasa Arab.' },
          { istilah: 'Tarkib (التَّرْكِيْب)', penjelasan: 'Susunan atau struktur tata bahasa dalam membentuk kalimat Bahasa Arab yang benar.' },
          { istilah: 'Harakat', penjelasan: 'Tanda baca vokal dalam tulisan Arab (fathah, kasrah, dammah, sukun, tasydid, tanwin) agar terbaca jelas.' },
          { istilah: 'Deep Learning', penjelasan: 'Pendekatan pembelajaran mendalam yang memadukan kesadaran penuh (mindful), kebermaknaan (meaningful), dan kegembiraan (joyful).' },
          { istilah: 'KKTP', penjelasan: 'Kriteria Ketercapaian Tujuan Pembelajaran sebagai tolok ukur ketercapaian kompetensi murid pada Kurikulum Merdeka.' },
        ],
        daftarPustaka: [
          `Kementerian Agama Republik Indonesia. (2020). Bahasa Arab MI ${input.kelas} Berdasarkan KMA Nomor 183 Tahun 2019. Jakarta: Direktorat KSKK Madrasah.`,
          'Kementerian Agama Republik Indonesia. (2022). Keputusan Menteri Agama (KMA) Nomor 347 Tahun 2022 tentang Pedoman Implementasi Kurikulum Merdeka pada Madrasah.',
          'Kementerian Agama Republik Indonesia. (2019). Keputusan Menteri Agama (KMA) Nomor 183 Tahun 2019 tentang Kurikulum PAI dan Bahasa Arab pada Madrasah.',
          'Badan Standar, Kurikulum, dan Asesmen Pendidikan. (2024). Panduan Pembelajaran dan Asesmen Kurikulum Merdeka. Jakarta: Kemendikbudristek.',
          'Thu‘aimah, Rusydi Ahmad. (2004). Ta‘lim al-‘Arabiyyah li Ghairi an-Nathiqina biha. Kairo: Dar al-Fikr al-‘Arabi.',
        ],
        catatanPengesahan: `Modul Ajar Bahasa Arab ${input.kelas} MI, LKPD, dan sepuluh perangkat lampiran ini disusun mengacu pada KMA 183/2019 dan KMA 347/2022 serta disahkan untuk kegiatan pembelajaran.`,
      },
    };
    return {
      ...content,
      kktp: buildAutoKktpFromModule(input, content),
    };
  }

  const subjectDalilByKey: Record<Exclude<SubjectProfileKey, 'bahasa-arab'>, {
    sumber: string;
    teksArab: string;
    transliterasi: string;
    terjemahan: string;
    kunciList: string[];
    implementasiList: string[];
    glosariumExtra: { istilah: string; penjelasan: string }[];
    pustaka1: string;
  }> = {
    fikih: {
      sumber: 'Q.S. Al-Bayyinah / 98: 5',
      teksArab: 'وَمَآ اُمِرُوْٓا اِلَّا لِيَعْبُدُوا اللّٰهَ مُخْلِصِيْنَ لَهُ الدِّيْنَ ەۙ حُنَفَاۤءَ وَيُقِيْمُوا الصَّلٰوةَ وَيُؤْتُوا الزَّكٰوةَ وَذٰلِكَ دِيْنُ الْقَيِّمَةِۗ',
      transliterasi: 'Wa mā umirū illā liya‘budullāha mukhliṣīna lahud-dīna ḥunafā’a wa yuqīmuṣ-ṣalāta wa yu’tuz-zakāta wa żālika dīnul-qayyimah.',
      terjemahan: 'Mereka tidak diperintah, kecuali untuk menyembah Allah dengan mengikhlaskan ketaatan kepada-Nya lagi hanif (lurus), melaksanakan salat, dan menunaikan zakat. Itulah agama yang lurus (benar).',
      kunciList: [
        `Niat Ikhlas & Kesesuaian Syariat: Setiap ibadah dalam materi "${input.materiPokok}" diawali niat karena Allah Swt. dan mengikuti tuntunan Nabi saw.`,
        'Syarat Sah & Rukun: Membedakan hal-hal yang harus dipenuhi sebelum ibadah (syarat) dan bagian inti selama pelaksanaan ibadah (rukun).',
        'Hal-Hal yang Membatalkan & Sunnah: Mengenali perkara yang menjaga kesempurnaan ibadah serta hal yang membatalkannya.',
        'Hikmah Tasyri‘ Ibadah: Ibadah menumbuhkan disiplin, kebersihan diri, kepedulian sosial, dan ketenangan jiwa murid.',
      ],
      implementasiList: [
        `Membiasakan pelaksanaan ibadah sesuai tata cara dan urutan rukun materi "${input.materiPokok}" dengan tertib.`,
        'Menjaga kebersihan diri, pakaian, dan tempat beribadah sebelum melaksanakan kewajiban agama.',
        'Mengajak teman sebaya melaksanakan ibadah tepat waktu dengan penuh kesadaran dan tanggung jawab.',
        'Menghindari hal-hal yang merusak sahnya ibadah serta segera memperbaiki kekeliruan saat diingatkan guru.',
        'Mengamalkan nilai disiplin dan kepedulian sosial di sekolah maupun di rumah sebagai buah dari ibadah.',
      ],
      glosariumExtra: [
        { istilah: 'Fikih', penjelasan: 'Ilmu yang membahas hukum-hukum syariat Islam praktis terkait ibadah dan muamalah berdasarkan dalil terperinci.' },
        { istilah: 'Rukun', penjelasan: 'Bagian pokok dalam suatu ibadah yang wajib dikerjakan; jika ditinggalkan maka ibadah tidak sah.' },
        { istilah: 'Syarat Sah', penjelasan: 'Ketentuan yang harus dipenuhi sebelum dan selama pelaksanaan ibadah agar ibadah dinilai sah menurut syariat.' },
        { istilah: 'Sunnah', penjelasan: 'Amalan pelengkap yang apabila dikerjakan mendapat pahala dan menyempurnakan ibadah.' },
      ],
      pustaka1: `Kementerian Agama Republik Indonesia. (2020). Fikih MI ${input.kelas} Berdasarkan KMA Nomor 183 Tahun 2019. Jakarta: Direktorat KSKK Madrasah.`,
    },
    'quran-hadis': {
      sumber: 'H.R. Bukhari No. 5027',
      teksArab: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
      transliterasi: 'Khairukum man ta‘allamal-qur’āna wa ‘allamah(u).',
      terjemahan: 'Sebaik-baik kalian adalah orang yang mempelajari Al-Qur’an dan mengajarkannya.',
      kunciList: [
        'Makharijul Huruf: Mengucapkan setiap huruf hijaiyah sesuai tempat keluarnya bunyi secara jelas dan fasih.',
        'Hukum Nun Sukun / Tanwin & Mim Sukun: Memperhatikan bacaan izhar, idgham, iqlab, dan ikhfa saat membaca ayat/hadis.',
        'Kadar Panjang Bacaan (Mad): Menjaga panjang harakat mad thabi‘i (2 harakat) dan mad far‘i sesuai kaidah tajwid.',
        `Pesan Pokok Materi "${input.materiPokok}": Menghubungkan makna ayat/hadis dengan perilaku saleh anak ${input.jenjang}.`,
      ],
      implementasiList: [
        'Membaca Al-Qur’an dan hadis pilihan setiap hari secara tartil di madrasah maupun bersama orang tua di rumah.',
        'Memperhatikan hukum tajwid dan tanda wakaf saat melafalkan bacaan.',
        `Mengamalkan pesan kebaikan dari materi "${input.materiPokok}" dalam pergaulan dengan guru, orang tua, dan teman.`,
        'Menghormati mushaf Al-Qur’an dengan berwudu sebelum menyentuh dan menyimpannya di tempat yang bersih.',
        'Saling menyimak hafalan ayat atau hadis dengan teman kelompok secara sabar dan jujur.',
      ],
      glosariumExtra: [
        { istilah: 'Tartil', penjelasan: 'Membaca Al-Qur’an secara perlahan, jelas, dan tepat sesuai kaidah ilmu tajwid serta makhraj huruf.' },
        { istilah: 'Tajwid', penjelasan: 'Ilmu yang mempelajari tata cara pengucapan huruf Al-Qur’an beserta hukum panjang-pendek dan dengungnya.' },
        { istilah: 'Makhraj', penjelasan: 'Tempat keluarnya bunyi huruf-huruf hijaiyah pada organ ucap manusia.' },
        { istilah: 'Hadis', penjelasan: 'Segala perkataan, perbuatan, dan ketetapan Nabi Muhammad saw. sebagai sumber ajaran Islam kedua.' },
      ],
      pustaka1: `Kementerian Agama Republik Indonesia. (2020). Al-Qur’an Hadis MI ${input.kelas} Berdasarkan KMA Nomor 183 Tahun 2019. Jakarta: Direktorat KSKK Madrasah.`,
    },
    'akidah-akhlak': {
      sumber: 'Q.S. Al-Qalam / 68: 4',
      teksArab: 'وَاِنَّكَ لَعَلٰى خُلُقٍ عَظِيْمٍ',
      transliterasi: 'Wa innaka la‘alā khuluqin ‘aẓīm.',
      terjemahan: 'Dan sesungguhnya engkau (Muhammad) benar-benar berbudi pekerti yang agung.',
      kunciList: [
        `Fondasi Keimanan: Memahami keyakinan tauhid dan hikmah dari materi "${input.materiPokok}" secara benar.`,
        'Keteladanan Akhlakul Karimah: Menghiasi diri dengan sikap jujur, santun, syukur, sabar, dan kasih sayang.',
        'Menghindari Akhlak Mazmumah: Mengenali dan menjauhi sifat tercela seperti sombong, dusta, dan iri hati.',
        'Kaidah Bacaan Kalimat Tayyibah / Dalil: Melafalkan zikir dan doa dengan makhraj dan adab yang tepat.',
      ],
      implementasiList: [
        'Membiasakan mengucap kalimat tayyibah sesuai situasi sehari-hari dengan penuh kesadaran kepada Allah Swt.',
        'Berbicara sopan kepada orang tua, guru, dan teman serta menjauhi ucapan kasar.',
        'Bersikap jujur dalam belajar, mengerjakan tugas, dan mengakui kesalahan dengan lapang dada.',
        'Menunjukkan kepedulian dan empati kepada teman yang membutuhkan bantuan.',
        'Mengevaluasi kebiasaan akhlak harian melalui jurnal kebaikan murid.',
      ],
      glosariumExtra: [
        { istilah: 'Akidah', penjelasan: 'Keyakinan hati yang kokoh dan teguh terhadap keesaan Allah Swt. beserta pokok-pokok keimanan Islam.' },
        { istilah: 'Akhlak Karimah', penjelasan: 'Perilaku mulia dan terpuji yang sesuai dengan tuntunan Al-Qur’an dan keteladanan Rasulullah saw.' },
        { istilah: 'Kalimat Tayyibah', penjelasan: 'Ucapan baik yang mengandung pujian, doa, atau pengakuan akan kebesaran Allah Swt.' },
        { istilah: 'Uswatun Hasanah', penjelasan: 'Teladan terbaik bagi umat Islam yang tercermin dalam kepribadian Nabi Muhammad saw.' },
      ],
      pustaka1: `Kementerian Agama Republik Indonesia. (2020). Akidah Akhlak MI ${input.kelas} Berdasarkan KMA Nomor 183 Tahun 2019. Jakarta: Direktorat KSKK Madrasah.`,
    },
    ski: {
      sumber: 'Q.S. Yusuf / 12: 111',
      teksArab: 'لَقَدْ كَانَ فِيْ قَصَصِهِمْ عِبْرَةٌ لِّاُولِى الْاَلْبَابِۗ',
      transliterasi: 'Laqad kāna fī qaṣaṣihim ‘ibratul li’ulil-albāb.',
      terjemahan: 'Sungguh, pada kisah-kisah mereka itu terdapat pengajaran bagi orang-orang yang mempunyai akal.',
      kunciList: [
        `Latar Belakang & Kronologi: Memahami urutan waktu, tempat, dan tokoh utama dalam peristiwa "${input.materiPokok}".`,
        'Strategi & Perjuangan Dakwah: Meneladani kesabaran, kebijaksanaan, musyawarah, dan akhlak mulia tokoh Islam.',
        'Nilai Perdamaian & Toleransi: Memahami cara Rasulullah saw. dan sahabat membangun masyarakat yang adil dan rukun.',
        'Ibrah Sejarah: Menarik hikmah nyata dari sejarah Islam untuk diterapkan murid pada masa kini.',
      ],
      implementasiList: [
        'Meneladani sifat sabar, jujur (Al-Amin), dan pantang menyerah tokoh Islam dalam belajar di sekolah.',
        'Menjaga persaudaraan, persatuan, dan sikap saling menghormati antarteman di kelas.',
        'Membiasakan bermusyawarah dan menghargai pendapat orang lain saat berdiskusi kelompok.',
        'Gemar membaca kisah teladan Nabi saw. dan para sahabat untuk memperkaya wawasan keislaman.',
        'Menyampaikan pendapat dan cerita ulang sejarah dengan bahasa yang santun dan runtut.',
      ],
      glosariumExtra: [
        { istilah: 'Ibrah', penjelasan: 'Pelajaran berharga dan hikmah mendalam yang dapat dipetik dari suatu peristiwa sejarah Islam.' },
        { istilah: 'Kronologi', penjelasan: 'Urutan waktu terjadinya peristiwa-peristiwa sejarah secara runtut dari awal hingga akhir.' },
        { istilah: 'Dakwah', penjelasan: 'Ajakan bijaksana menuju kebaikan, keimanan, dan kebenaran sesuai ajaran Islam.' },
        { istilah: 'Ukhuwah', penjelasan: 'Persaudaraan yang erat dilandasi iman, kasih sayang, dan sikap saling tolong-menolong.' },
      ],
      pustaka1: `Kementerian Agama Republik Indonesia. (2020). Sejarah Kebudayaan Islam MI ${input.kelas} Berdasarkan KMA Nomor 183 Tahun 2019. Jakarta: Direktorat KSKK Madrasah.`,
    },
    pai: {
      sumber: 'Q.S. Al-Mujadilah / 58: 11',
      teksArab: 'يَرْفَعِ اللّٰهُ الَّذِيْنَ اٰمَنُوْا مِنْكُمْۙ وَالَّذِيْنَ اُوْتُوا الْعِلْمَ دَرَجٰتٍۗ',
      transliterasi: 'Yarfa‘illāhul-lażīna āmanū minkum wallażīna ūtul-‘ilma darajāt.',
      terjemahan: 'Allah akan mengangkat (derajat) orang-orang yang beriman di antaramu dan orang-orang yang diberi ilmu beberapa derajat.',
      kunciList: [
        `Konsep Inti Materi: Memahami makna, tujuan, dan landasan ajaran Islam dalam topik "${input.materiPokok}".`,
        'Ketepatan Lafaz & Tajwid Dalil: Membaca ayat/hadis/doa terkait secara tartil sesuai makhraj huruf.',
        'Integrasi Ilmu dan Amal: Menghubungkan pemahaman teori dengan kebiasaan baik murid di sekolah dan rumah.',
        'Nilai Moderasi & Akhlak Mulia: Menumbuhkan sikap jujur, peduli sesama, disiplin, dan toleran.',
      ],
      implementasiList: [
        'Membiasakan berdoa sebelum dan sesudah beraktivitas serta menjaga kebersihan diri dan kelas.',
        `Mempraktikkan nilai keteladanan dari materi "${input.materiPokok}" dalam interaksi harian.`,
        'Bersikap jujur, hormat kepada orang tua dan guru, serta saling menolong dalam kebaikan.',
        'Melaksanakan ibadah wajib dengan tertib dan penuh kesadaran.',
        'Menjaga kerukunan serta menghargai perbedaan antarteman di lingkungan sekolah.',
      ],
      glosariumExtra: [
        { istilah: 'Dalil Naqli', penjelasan: 'Landasan ajaran Islam yang bersumber langsung dari Al-Qur’an dan Hadis Nabi Muhammad saw.' },
        { istilah: 'Tartil', penjelasan: 'Membaca Al-Qur’an secara perlahan, jelas, dan tepat sesuai kaidah ilmu tajwid.' },
        { istilah: 'Akhlak Mulia', penjelasan: 'Budi pekerti terpuji yang tercermin dalam ucapan dan perbuatan sehari-hari.' },
        { istilah: 'Rahmatan lil ‘Alamin', penjelasan: 'Ajaran Islam yang membawa kasih sayang, kedamaian, dan kemaslahatan bagi seluruh alam.' },
      ],
      pustaka1: `Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI. (2023). Pendidikan Agama Islam dan Budi Pekerti untuk SD/MI ${input.kelas}. Jakarta: Pusat Perbukuan.`,
    },
  };

  const subj = subjectDalilByKey[profile.key as Exclude<SubjectProfileKey, 'bahasa-arab'>] || subjectDalilByKey.pai;

  const content: GeneratedModuleContent = {
    desainPembelajaran: {
      tujuanPembelajaran: resolvedTpList,
      alurTujuanPembelajaran: resolvedAtpList,
      pemahamanBermakna: `Mempelajari "${input.materiPokok}" dalam mata pelajaran ${input.mapel} (${input.kelas} ${input.jenjang}) menumbuhkan kesadaran spiritual, pemahaman konsep keislaman yang kokoh, serta dorongan nyata bagi murid untuk mengamalkannya dengan penuh kegembiraan dan tanggung jawab.`,
      pertanyaanPemantik: [
        `Apa yang sudah kamu ketahui tentang "${input.materiPokok}" sebelum pelajaran hari ini dimulai?`,
        `Mengapa materi "${input.materiPokok}" penting untuk dipraktikkan dalam kehidupan kita sebagai pelajar muslim?`,
        `Bagaimana contoh perbuatan nyata di kelas yang mencerminkan pemahamanmu terhadap materi ini?`,
      ],
      kemitraanPembelajaran: `Kolaborasi antara guru ${input.mapel}, teman sebaya melalui diskusi dan tutor sebaya di kelas, serta keterlibatan orang tua dalam memantau pembiasaan baik murid di rumah.`,
      lingkunganPembelajaran: `Ruang kelas ${input.jenjang} yang bersih, nyaman, bernuansa Islami, inklusif, serta mendukung dialog aktif dan praktik langsung yang santun.`,
      pemanfaatanDigital: `Tayangan materi visual/audio interaktif, kartu konsep digital, kuis kelas terpadu, dan referensi kitab/Al-Qur’an digital Kemenag RI.`,
    },
    pengalamanBelajar: {
      pertemuanList: makeMeetings([
        {
          judul: `Memahami Konsep Pokok & Dalil "${input.materiPokok}"`,
          tujuan: `Murid memahami konsep utama dan pesan dalil materi "${input.materiPokok}" melalui pengamatan dan diskusi terbimbing.`,
          pendahuluan: [
            'Murid menjawab salam pembuka guru dengan semangat, berdoa sebelum belajar, dan melakukan pembiasaan literasi ayat/doa singkat.',
            `Murid menyimak apersepsi guru mengenai topik "${input.materiPokok}" yang dikaitkan dengan pengalaman sehari-hari.`,
            'Murid menyimak tujuan pembelajaran serta kesepakatan kelas.',
          ],
          memahami: [
            `Murid menyimak penjelasan dan tayangan/bacaan materi pokok "${input.materiPokok}" pada bahan ajar ${input.mapel}.`,
            'Murid membaca dalil utama beserta arti dan merumuskan poin-poin penting bersama teman sebangku.',
            'Murid bertanya jawab dengan guru untuk memperjelas konsep yang belum dipahami.',
          ],
          mengaplikasikan: [
            'Murid berdiskusi dalam kelompok kecil untuk melengkapi peta konsep atau kartu pasangan materi.',
            `Murid menyelesaikan tugas LKPD ${meetingCount === 1 ? 'hari ini' : 'pertemuan pertama'} terkait konsep dasar "${input.materiPokok}".`,
          ],
          refleksiInti: [
            'Murid mempresentasikan hasil diskusi kelompok di depan kelas secara percaya diri.',
            'Murid saling memberikan tanggapan santun atas presentasi kelompok lain.',
          ],
          penutup: [
            `Murid bersama guru merangkum poin penting materi ${meetingCount === 1 ? 'hari ini' : 'pertemuan pertama'}.`,
            'Murid menerima pesan pembiasaan di rumah, berdoa penutup, dan menjawab salam guru.',
          ],
        },
        {
          judul: `Praktik Penerapan & Karya Kreatif "${input.materiPokok}"`,
          tujuan: `Murid mampu mempraktikkan keterampilan inti serta menyusun karya/studi kasus penerapan "${input.materiPokok}".`,
          pendahuluan: [
            'Murid menjawab salam, berdoa, serta mengulas kembali kesimpulan materi dari pertemuan sebelumnya.',
            'Murid menanggapi pertanyaan pemantik guru tentang praktik baik yang sudah dilakukan di rumah.',
            'Murid menyimak alur kegiatan praktik/karya kelompok pada pertemuan kedua.',
          ],
          memahami: [
            'Murid mencermati contoh kasus nyata atau demonstrasi praktik terkait materi.',
            'Murid menganalisis langkah-langkah penerapan yang tepat sesuai ketentuan materi ajar.',
          ],
          mengaplikasikan: [
            `Murid secara berkelompok mengerjakan studi kasus atau praktik langsung/karya mini bertema "${input.materiPokok}".`,
            'Murid berlatih menunjukkan sikap kerja sama, jujur, dan tanggung jawab selama kegiatan.',
          ],
          refleksiInti: [
            'Murid memajang atau mendemonstrasikan hasil kerja kelompok dan menyusun komitmen pribadi.',
            'Murid menyimak penguatan makna dan hikmah materi dari guru.',
          ],
          penutup: [
            'Murid mengerjakan soal evaluasi akhir secara mandiri dan jujur.',
            'Murid berdoa bersama setelah belajar dan menjawab salam penutup guru.',
          ],
        },
        {
          judul: `Pendalaman Kasus Kontekstual & Evaluasi Sumatif "${input.materiPokok}"`,
          tujuan: `Murid mampu mengevaluasi penerapan materi dalam kehidupan sehari-hari dan menuntaskan asesmen sumatif.`,
          pendahuluan: [
            'Murid menjawab salam, berdoa bersama, dan mengikuti kuis kilat pengingat konsep materi.',
            'Murid menyimak tujuan dan agenda kegiatan pendalaman pada pertemuan ketiga.',
            'Murid mempersiapkan alat tulis dan lembar kerja akhir.',
          ],
          memahami: [
            'Murid menelaah kembali kesalahan umum atau tantangan penerapan materi di lingkungan sekitar.',
            'Murid menyimpulkan solusi terbaik berdasarkan nilai-nilai keislaman.',
          ],
          mengaplikasikan: [
            'Murid mempraktikkan simulasi/presentasi akhir dan mengerjakan asesmen sumatif dengan tertib.',
            'Murid menuliskan rencana pembiasaan pribadi selama sepekan ke depan.',
          ],
          refleksiInti: [
            'Murid merefleksikan pengalaman belajar sepanjang 3 pertemuan.',
            'Murid memberikan apresiasi kepada teman dan kelompok terbaik.',
          ],
          penutup: [
            'Murid menyimak informasi hasil belajar dan tindak lanjut pengayaan atau remedial.',
            'Murid membaca doa penutup majelis dan menjawab salam guru.',
          ],
        },
      ]),
    },
    asesmenRingkasan: {
      diagnostik: `Pemetaan kesiapan belajar, literasi bacaan, dan pengetahuan awal murid ${input.kelas} tentang materi "${input.materiPokok}" pada mapel ${input.mapel}.`,
      formatif: `Observasi sikap spiritual dan sosial, penilaian unjuk kerja/praktik selama proses pembelajaran, serta pemeriksaan LKPD.`,
      sumatif: `Tes tertulis (Pilihan Ganda dan Uraian HOTS) serta penilaian hasil karya/praktik pada akhir lingkup materi.`,
    },
    lampiran1Diagnostik: {
      pengantar: `Asesmen diagnostik dilaksanakan selama 15 menit pertama pada awal pertemuan ${input.mapel} (${input.kelas} ${input.jenjang}) untuk memetakan kondisi sosial-emosional, gaya belajar murid (visual, auditori, kinestetik), literasi bacaan Arab dasar, serta pengetahuan awal mengenai topik "${input.materiPokok}". Data pemetaan ini menjadi dasar guru merancang pendampingan berdiferensiasi di kelas.`,
      instrumenNonKognitif: [
        `Bagaimana perasaanmu saat mengikuti pelajaran ${input.mapel} hari ini? (Sangat Senang / Tenang / Biasa Saja / Butuh Semangat)`,
        'Cara belajar apa yang paling kamu sukai di kelas? (Mendengarkan kisah, membaca bersama, praktik langsung, atau diskusi kelompok)',
        'Apakah kamu terbiasa mengulang bacaan ayat, hadis, atau pembiasaan ibadah/akhlak di rumah bersama keluarga?',
        'Suasana belajar seperti apa yang membuatmu paling fokus dan berani bertanya kepada guru?',
        'Dengan siapa kamu merasa paling nyaman bekerja sama saat kegiatan diskusi kelompok?',
      ],
      instrumenKognitif: [
        `Apa yang sudah kamu ketahui secara singkat tentang istilah atau topik "${input.materiPokok}"?`,
        'Pernahkah kamu melihat atau mempraktikkan hal yang berkaitan dengan materi ini di rumah, masjid, atau madrasah?',
        `Mengapa seorang pelajar muslim di ${input.jenjang} perlu mempelajari dan mengamalkan materi "${input.materiPokok}" sejak dini?`,
        'Bacalah potongan lafaz/dalil atau istilah kunci yang ditunjukkan guru di papan tulis! Bagian mana yang mudah dan mana yang perlu dilatih?',
        'Sebutkan satu contoh sikap baik di kelas atau rumah yang mencerminkan pemahamanmu terhadap pelajaran hari ini!',
      ],
      tindakLanjutPemetaan:
        'Berdasarkan hasil pemetaan awal, guru menerapkan pembelajaran berdiferensiasi: (1) Kelompok Perlu Bimbingan: murid yang masih kesulitan membaca lafaz atau memahami istilah dasar dibantu lewat bimbingan kelompok kecil dan kartu konsep bergambar; (2) Kelompok Berkembang: murid berlatih menghubungkan konsep dengan contoh nyata; (3) Kelompok Siap/Mahir: murid diarahkan menjadi penggerak diskusi dan menerima tantangan pengayaan analisis kasus.',
    },
    lampiran2PenilaianSikap: {
      pengantar: `Penilaian non-tes dilakukan melalui observasi langsung terhadap perilaku spiritual dan sosial murid selama mengikuti pembelajaran ${input.mapel} (${input.kelas} Semester ${semText}). Rubrik ini mengacu pada Dimensi Profil Lulusan${input.jenjang === 'MI' ? ' dan nilai Profil Pelajar Rahmatan lil Alamin (Ta’addub, Qudwah, Tasamuh)' : ''} untuk memantau pembentukan karakter secara objektif dan berkesinambungan.`,
      aspekSikap: [
        {
          aspek: 'Religius & Adab (Ta’addub)',
          indikator: 'Berdoa dengan khusyuk sebelum dan sesudah belajar serta bersikap santun kepada guru dan teman.',
          skor4: 'Selalu berdoa khusyuk dan menunjukkan adab yang sangat santun dalam ucapan maupun tindakan tanpa diingatkan.',
          skor3: 'Sering berdoa dengan tertib dan bersikap sopan selama kegiatan belajar berlangsung.',
          skor2: 'Berdoa dan bersikap tertib apabila sesekali diingatkan oleh guru atau teman.',
          skor1: 'Belum menunjukkan kekhusyukan berdoa dan masih memerlukan bimbingan adab belajar secara intensif.',
        },
        {
          aspek: 'Kejujuran & Kemandirian',
          indikator: `Menyelesaikan tugas ${input.mapel} secara jujur, percaya diri, dan mengamalkan pembiasaan materi.`,
          skor4: 'Selalu mengerjakan tugas mandiri/kelompok secara jujur, tuntas, teliti, dan selesai tepat waktu.',
          skor3: 'Mengerjakan tugas dengan jujur dan berusaha menyelesaikan seluruh instruksi dengan baik.',
          skor2: 'Menyelesaikan sebagian tugas dan perlu sesekali diarahkan agar tetap fokus hingga tuntas.',
          skor1: 'Belum menuntaskan tugas dan memerlukan pendampingan khusus dalam kemandirian belajar.',
        },
        {
          aspek: 'Kolaborasi & Kepedulian (Gotong Royong)',
          indikator: 'Bekerja sama secara adil dalam kelompok diskusi serta menjaga kebersihan dan ketertiban kelas.',
          skor4: 'Aktif membantu teman yang kesulitan, membagi peran tugas secara adil, dan berinisiatif menjaga kebersihan kelas.',
          skor3: 'Berpartisipasi baik dalam diskusi kelompok dan ikut menjaga kerapian tempat belajar.',
          skor2: 'Mau bekerja sama hanya ketika diminta oleh guru atau ketua kelompok.',
          skor1: 'Kurang terlibat dalam kerja kelompok dan kurang peduli terhadap kebersihan lingkungan belajar.',
        },
        {
          aspek: 'Penalaran Kritis & Kesantunan Berpendapat',
          indikator: 'Aktif bertanya atau menjawab pertanyaan dengan alasan bijak serta menghargai pendapat teman.',
          skor4: 'Berani menyampaikan gagasan kritis dengan bahasa yang sangat santun dan selalu menghormati pendapat berbeda.',
          skor3: 'Mau menanggapi pertanyaan guru/teman secara sopan sesuai topik pembahasan.',
          skor2: 'Menyampaikan pendapat singkat apabila ditunjuk atau diberi pancingan oleh guru.',
          skor1: 'Belum berani mengemukakan pendapat atau masih sering menyela pembicaraan teman.',
        },
      ],
      jurnalObservasiKeterangan: `Guru mencatat kejadian sikap positif menonjol maupun perilaku yang memerlukan pembinaan pada jurnal observasi harian ${input.mapel}. Rumus Nilai Sikap = (Total Skor Perolehan ÷ 16) × 100 dengan kategori Sangat Baik (86–100), Baik (75–85), Cukup (60–74), dan Perlu Bimbingan (<60) sebagai dasar pembinaan karakter bersama wali murid.`,
    },
    lampiran3AsesmenFormatif: {
      pengantar: `Asesmen formatif ${input.mapel} (${input.kelas}) dilakukan secara autentik selama proses pembelajaran untuk mengukur ketepatan pemahaman konsep, kelancaran pelafalan/hafalan dalil, keterampilan praktik inti, serta kualitas unjuk kerja kelompok pada materi "${input.materiPokok}". Umpan balik diberikan langsung agar murid segera memperbaiki kekeliruannya.`,
      rubrikPraktik: [
        {
          kriteria: 'Ketepatan Pemahaman Konsep Inti',
          sangatBaik: `Menjelaskan konsep, tujuan, serta ketentuan utama "${input.materiPokok}" dengan sangat tepat dan runtut.`,
          baik: 'Menjelaskan konsep inti materi dengan benar, terdapat 1 kekeliruan detail ringan.',
          cukup: 'Mampu menjelaskan bagian pokok materi dengan pancingan dan bimbingan sesekali dari guru.',
          perluBimbingan: 'Masih kesulitan menjelaskan konsep dasar materi dan memerlukan pendampingan langsung.',
        },
        {
          kriteria: 'Ketepatan Pelafalan Dalil / Istilah Kunci',
          sangatBaik: 'Melafalkan ayat, hadis, doa, atau istilah keislaman terkait materi dengan fasih, jelas, dan makhraj tepat.',
          baik: 'Melafalkan bacaan dan istilah kunci dengan benar serta hanya sedikit kekeliruan panjang-pendek.',
          cukup: 'Mampu membaca/melafalkan istilah inti dengan bimbingan contoh suara dari guru atau pasangan.',
          perluBimbingan: 'Masih terbata-bata dalam melafalkan bacaan Arab/istilah kunci dan butuh latihan talqin.',
        },
        {
          kriteria: 'Keterampilan Praktik / Simulasi Penerapan',
          sangatBaik: 'Mempraktikkan urutan langkah atau simulasi keteladanan dengan sangat runtut, percaya diri, dan tepat.',
          baik: 'Mempraktikkan tugas sesuai langkah kerja dengan cukup lancar dan sedikit arahan.',
          cukup: 'Mempraktikkan sebagian langkah secara tepat namun masih tampak ragu-ragu.',
          perluBimbingan: 'Belum mampu mempraktikkan langkah inti tanpa bimbingan langsung tahap demi tahap.',
        },
        {
          kriteria: 'Kualitas Karya / Penyelesaian LKPD Kelompok',
          sangatBaik: 'Hasil kerja sangat lengkap, bersih, rapi, kreatif, serta mencerminkan kerja sama kelompok yang solid.',
          baik: 'Hasil kerja lengkap, jelas terbaca, dan rapi sesuai arahan tugas.',
          cukup: 'Hasil kerja cukup terbaca namun masih ada bagian uraian yang belum terisi tuntas.',
          perluBimbingan: 'Tugas belum selesai dan kurang rapi, memerlukan bimbingan penulisan serta penyusunan.',
        },
      ],
      panduanPenilaianHarian:
        'Rumus Nilai Formatif = (Total Skor Perolehan ÷ 16) × 100. Konversi Predikat: 86–100 (Sangat Baik), 75–85 (Baik), 60–74 (Cukup), dan <60 (Perlu Bimbingan). Murid dinyatakan tuntas keterampilan apabila mencapai skor minimal 75 (kategori Baik); nilai < 75 mendapat bimbingan ulang.',
    },
    lampiran4AsesmenSumatif: {
      pengantar: `Asesmen sumatif dilaksanakan selama 35 menit pada akhir lingkup materi "${input.materiPokok}" (${input.mapel} ${input.kelas}) untuk mengukur ketercapaian seluruh Tujuan Pembelajaran secara objektif melalui soal Pilihan Ganda dan Uraian HOTS berjenjang C1–C4.`,
      kisiKisi: [
        {
          no: 1,
          indikator: `Menjelaskan pengertian, tujuan, dan unsur utama pada materi "${input.materiPokok}".`,
          levelKognitif: 'C1 – C2 (Memahami)',
          bentukSoal: 'Pilihan Ganda (No. 1)',
        },
        {
          no: 2,
          indikator: `Menentukan landasan dalil Al-Qur’an atau Hadis serta adab belajar terkait "${input.materiPokok}".`,
          levelKognitif: 'C2 (Memahami)',
          bentukSoal: 'Pilihan Ganda (No. 2–3)',
        },
        {
          no: 3,
          indikator: `Mengidentifikasi contoh penerapan nilai "${input.materiPokok}" di sekolah dan kehidupan sehari-hari.`,
          levelKognitif: 'C3 (Menerapkan)',
          bentukSoal: 'Pilihan Ganda (No. 4–5) & Uraian (No. 1–2)',
        },
        {
          no: 4,
          indikator: `Menganalisis hikmah pembiasaan dan solusi studi kasus terkait materi "${input.materiPokok}".`,
          levelKognitif: 'C4 (Menganalisis / HOTS)',
          bentukSoal: 'Uraian HOTS (No. 3)',
        },
      ],
      soalPilihanGanda: [
        {
          nomor: 1,
          pertanyaan: `Pokok bahasan utama yang dipelajari pada materi "${input.materiPokok}" (${input.mapel}) bertujuan menanamkan ....`,
          pilihan: [
            'A. Sikap acuh tak acuh terhadap aturan',
            'B. Pemahaman agama yang benar dan pembiasaan amal saleh',
            'C. Kebiasaan menunda pekerjaan baik',
            'D. Persaingan yang tidak sehat',
          ],
          kunciJawaban: 'B',
        },
        {
          nomor: 2,
          pertanyaan: `Sumber landasan utama ajaran Islam dalam memahami materi "${input.materiPokok}" adalah ....`,
          pilihan: [
            'A. Al-Qur’an dan Hadis Nabi Muhammad saw.',
            'B. Cerita fiksi tanpa dasar',
            'C. Dugaan pribadi semata',
            'D. Kebiasaan yang bertentangan dengan adab',
          ],
          kunciJawaban: 'A',
        },
        {
          nomor: 3,
          pertanyaan: 'Sikap murid yang benar ketika mengikuti diskusi kelompok di kelas adalah ....',
          pilihan: [
            'A. Memaksakan pendapat sendiri',
            'B. Bekerja sama, berbagi tugas adil, dan menghargai pendapat teman',
            'C. Membiarkan ketua kelompok bekerja sendirian',
            'D. Bermain saat teman lain berdiskusi',
          ],
          kunciJawaban: 'B',
        },
        {
          nomor: 4,
          pertanyaan: `Manfaat mempelajari materi "${input.materiPokok}" bagi murid ${input.jenjang} dalam kehidupan sehari-hari adalah ....`,
          pilihan: [
            'A. Menjadikan pribadi lebih disiplin, santun, dan taat beribadah',
            'B. Membuat murid menjadi malas belajar',
            'C. Menambah pertengkaran di lingkungan sekolah',
            'D. Mengabaikan nasihat orang tua dan guru',
          ],
          kunciJawaban: 'A',
        },
        {
          nomor: 5,
          pertanyaan: 'Apabila menemukan teman yang kesulitan memahami bacaan atau konsep pelajaran, tindakan terbaik kita adalah ....',
          pilihan: [
            'A. Mengejek kekurangannya di depan kelas',
            'B. Membiarkannya tanpa peduli',
            'C. Membantunya belajar dengan sabar dan tutur kata yang santun',
            'D. Menyembunyikan buku catatan kita',
          ],
          kunciJawaban: 'C',
        },
      ],
      soalUraian: [
        {
          nomor: 1,
          pertanyaan: `Jelaskan dengan bahasamu sendiri makna inti dari materi "${input.materiPokok}" pada mata pelajaran ${input.mapel}!`,
          pedomanJawaban: `Murid menjelaskan konsep pokok, tujuan pembelajaran, serta nilai kebaikan dari topik "${input.materiPokok}" secara runtut dan tepat.`,
          skorMaks: 10,
        },
        {
          nomor: 2,
          pertanyaan: `Tuliskan 2 contoh penerapan nyata materi "${input.materiPokok}" yang dapat kamu lakukan di ${input.jenjang} dan di rumah!`,
          pedomanJawaban: 'Dua contoh perbuatan nyata sehari-hari yang selaras dengan nilai akhlak/ibadah/sejarah pada materi ajar.',
          skorMaks: 10,
        },
        {
          nomor: 3,
          pertanyaan: `Mengapa seorang murid yang memahami "${input.materiPokok}" harus membiasakan sikap jujur, disiplin, dan saling menghormati?`,
          pedomanJawaban: 'Karena hakikat belajar ilmu agama bukan hanya menghafal teori, melainkan membentuk akhlak mulia dan ketaatan dalam kehidupan nyata.',
          skorMaks: 10,
        },
      ],
      rumusNilaiAkhir:
        'Skor PG (5 soal × 10 = 50) + Skor Uraian (3 soal × 10 = 30) = Skor Maksimal 80. Nilai Akhir = (Total Skor Perolehan ÷ 80) × 100. Batas ketuntasan KKTP ≥ 75; nilai < 75 mengikuti program remedial dan nilai ≥ 80 berhak memperoleh pengayaan.',
    },
    lampiran5Refleksi: {
      pengantar: `Lembar refleksi dan umpan balik menjadi sarana penting dalam pembelajaran mendalam (Deep Learning) bagi guru dan murid ${input.kelas} untuk meninjau pemahaman materi, pengalaman emosional saat belajar, serta kualitas kerja sama kelas pada mata pelajaran ${input.mapel}.`,
      refleksiPesertaDidik: [
        `Bagian materi "${input.materiPokok}" manakah yang paling mudah kamu pahami dan paling berkesan hari ini? Jelaskan alasannya!`,
        'Keterampilan, bacaan, atau nilai kebaikan apa yang paling berhasil kamu kuasai selama diskusi dan praktik di kelas?',
        'Kegiatan belajar mana (membaca dalil, diskusi kelompok, praktik/simulasi, atau kuis) yang paling membuatmu bersemangat?',
        'Perbuatan baik nyata apa yang akan kamu biasakan di sekolah dan rumah mulai hari ini setelah mempelajari materi ini?',
        'Adakah bagian bacaan, istilah keislaman, atau konsep materi yang masih ingin kamu tanyakan lebih lanjut kepada guru?',
      ],
      refleksiPendidik: [
        `Apakah seluruh murid terlibat aktif dan gembira selama fase Memahami, Mengaplikasikan, dan Refleksi pada mapel ${input.mapel}?`,
        'Apakah alokasi waktu pada setiap tahapan kegiatan sudah efektif untuk mendampingi kebutuhan belajar murid yang beragam?',
        'Media ajar atau aktivitas kelompok mana yang paling membantu murid memahami konsep inti pelajaran hari ini?',
        'Murid mana saja yang sudah tuntas KKTP (≥ 75) dan siapa yang memerlukan penguatan melalui program remedial?',
        'Perbaikan metode, alat peraga, atau strategi pendampingan apa yang perlu disiapkan untuk materi pertemuan berikutnya?',
      ],
      lembarUmpanBalikTeman: [
        'Teman kelompok saya aktif berdiskusi dan membantu menjelaskan bagian materi yang belum dipahami dengan sabar.',
        'Teman saya berbicara sopan dan menghargai perbedaan pendapat selama kegiatan pembelajaran berlangsung.',
        'Teman saya mau berbagi tugas secara adil dan ikut menjaga kebersihan meja serta kerapian kelas.',
        'Kami menyelesaikan seluruh tugas LKPD dan proyek kelompok tepat waktu dengan kerja sama yang solid.',
      ],
    },
    lampiran6MateriLengkap: {
      judulMateri: `${input.mapel} (${input.kelas} ${input.jenjang}): ${input.materiPokok}`,
      dalilNaqli: {
        sumber: subj.sumber,
        teksArab: subj.teksArab,
        transliterasi: subj.transliterasi,
        terjemahan: subj.terjemahan,
      },
      uraianMendalam: [
        `Materi "${input.materiPokok}" dalam mata pelajaran ${input.mapel} (${input.fase} / ${input.kelas} Semester ${semText}) dirancang untuk membekali murid dengan pemahaman konseptual yang benar sekaligus penghayatan spiritual yang bermakna. Pada tahap awal, murid diajak mengenali pengertian pokok, ruang lingkup bahasan, serta landasan dalil Al-Qur’an maupun Hadis yang menjadi pijakan ajaran Islam.`,
        `Dalam implementasi pembelajaran mendalam (Deep Learning), murid tidak sekadar menghafal pengertian secara tekstual, melainkan diajak menggali alasan, makna kandungan, serta hubungan materi "${input.materiPokok}" dengan pengalaman nyata di madrasah, keluarga, dan lingkungan teman sebaya. Proses diskusi kelompok, tanya jawab terbimbing, dan telaah studi kasus melatih murid bernalar kritis serta mengambil kesimpulan yang bijaksana.`,
        `Selanjutnya, pemahaman konseptual diwujudkan melalui keterampilan praktik maupun pembiasaan langsung sesuai karakteristik mata pelajaran ${input.mapel}. Murid dilatih melafalkan istilah atau dalil secara tertib, melaksanakan urutan tata cara dengan teliti, serta meneladani nilai-nilai mulia yang terkandung di dalamnya melalui karya kreatif dan simulasi peran.`,
        `Dengan pembiasaan yang konsisten di sekolah dan dipantau bersama orang tua di rumah, nilai-nilai dari materi "${input.materiPokok}" akan tertanam kuat menjadi bagian dari karakter pelajar yang beriman, bertakwa, jujur, mandiri, gemar bergotong royong, serta menebarkan kasih sayang bagi sesama.`,
      ],
      tajwidAtauKonsepKunci: [
        ...subj.kunciList,
        `Keterpaduan Nilai & Karakter: Menjadikan pemahaman "${input.materiPokok}" sebagai dorongan amal saleh dan pengendalian diri dalam pergaulan.`,
      ],
      implementasiKehidupan: [
        ...subj.implementasiList,
        'Mengajak anggota keluarga di rumah saling mengingatkan dalam kebaikan dan menjaga konsistensi amal harian.',
      ],
    },
    lampiran7MediaDigital: {
      pengantar: `Pemanfaatan media digital dalam pembelajaran ${input.mapel} (${input.kelas}) menerapkan pendekatan TPACK agar materi "${input.materiPokok}" tersaji secara visual, auditori, dan interaktif. Media dipilih secara selektif untuk membantu murid menghafal lafaz, memahami alur konsep, serta menguji pemahamannya secara menyenangkan.`,
      daftarMedia: [
        {
          namaMedia: `Slide & Poster Konsep "${input.materiPokok}"`,
          jenis: 'Media Visual Grafis',
          kegunaanDalamKelas:
            'Menyajikan peta konsep terstruktur, poin hukum/dalil kunci, serta ilustrasi penerapan perilaku ramah anak untuk diskusi kelompok.',
          tautanAtauSumber: 'Slide Presentasi Guru & Media Interaktif Kelas',
        },
        {
          namaMedia: `Audio / Video Pembelajaran ${input.mapel}`,
          jenis: 'Media Audio / Video',
          kegunaanDalamKelas:
            'Menghadirkan contoh pelafalan makhraj dalil, kisah keteladanan Islami, atau demonstrasi langkah praktik yang mudah ditiru murid.',
          tautanAtauSumber: 'Portal Pembelajaran Resmi Kemenag / Kemendikbudristek',
        },
        {
          namaMedia: 'Al-Qur’an & Referensi Keagamaan Digital Kemenag RI',
          jenis: 'Aplikasi / Web Referensi',
          kegunaanDalamKelas:
            'Menampilkan teks ayat Al-Qur’an, terjemahan resmi Kemenag RI, dan rujukan materi sesuai kurikulum madrasah/sekolah.',
          tautanAtauSumber: 'https://quran.kemenag.go.id',
        },
        {
          namaMedia: 'Media Interaktif & Kuis Evaluasi Digital',
          jenis: 'Evaluasi Gamifikasi',
          kegunaanDalamKelas: `Menguji penguasaan materi "${input.materiPokok}" melalui permainan kartu, simulasi kelas, dan kuis interaktif secara langsung.`,
          tautanAtauSumber: 'Media Pembelajaran Interaktif Terintegrasi Modul',
        },
      ],
      panduanPemanfaatanAman:
        'Guru mendampingi penuh penggunaan perangkat digital di ruang kelas, memastikan materi yang diakses bebas iklan maupun konten yang tidak sesuai usia anak, serta membatasi paparan layar maksimal 20–30% durasi jam pelajaran. Aktivitas digital selalu diseimbangkan dengan interaksi lisan tatap muka, praktik langsung, dan penulisan manual, serta disertai kartu cetak cadangan apabila internet/listrik bermasalah.',
    },
    lampiran8Lkpd: {
      judulLkpd: `Lembar Kerja Peserta Didik (LKPD) ${input.mapel}: ${input.materiPokok}`,
      pengantar: `LKPD ${input.mapel} ini disusun berbasis pembelajaran aktif agar murid ${input.kelas} Semester ${semText} berlatih memahami konsep pokok, menelaah dalil, memecahkan studi kasus, dan merancang penerapan nyata materi "${input.materiPokok}" secara mandiri maupun berkelompok.`,
      petunjukBelajar: [
        'Awali kegiatan belajar dengan membaca Basmalah dan doa memohon ilmu yang bermanfaat serta kemudahan berpikir.',
        'Tuliskan identitas nama lengkap, kelas, dan nama anggota kelompokmu pada tabel identitas dengan rapi.',
        'Bacalah setiap instruksi tugas secara teliti dan pahami maksud soal sebelum menuliskan jawaban.',
        'Diskusikan bagian tugas kelompok secara santun, saling menghargai pendapat, dan membagi peran dengan adil.',
        'Kerjakan tugas mandiri secara jujur, rapi, serta periksa kembali kelengkapan jawaban sebelum dikumpulkan kepada guru.',
      ],
      tugasPerPertemuan: Array.from({ length: meetingCount }, (_, idx) => ({
        nomor: idx + 1,
        judulAktivitas:
          idx === 0
            ? `Pertemuan 1 — Eksplorasi Konsep Dasar (${input.materiPokok})`
            : idx === 1
              ? `Pertemuan 2 — Studi Kasus & Penerapan (${input.materiPokok})`
              : `Pertemuan 3 — Penguatan Refleksi & Komitmen Diri`,
        instruksi:
          idx === 0
            ? `Diskusikan bersama kelompokmu poin-poin utama materi "${input.materiPokok}" dan tuliskan jawabannya secara runtut!`
            : idx === 1
              ? 'Analisis situasi kehidupan sehari-hari berikut dan tuliskan langkah penerapan terbaik sesuai materi ajar!'
              : 'Tuliskan rangkuman pembelajaran terpenting dan komitmen pembiasaan baik selama sepekan ke depan!',
        daftarSoal:
          idx === 0
            ? [
                `Jelaskan dengan bahasamu sendiri pengertian dan tujuan utama mempelajari "${input.materiPokok}"!`,
                'Tuliskan 2 konsep kunci atau landasan dalil penting yang telah dipelajari hari ini beserta artinya!',
                'Sebutkan 3 contoh perilaku nyata di sekolah dan rumah yang mencerminkan pemahaman materi tersebut!',
                'Mengapa sikap disiplin, santun, dan jujur sangat berkaitan erat dengan materi hari ini?',
              ]
            : idx === 1
              ? [
                  `Kasus 1: Bagaimana caramu menerapkan nilai "${input.materiPokok}" saat terjadi perbedaan pendapat atau perselisihan di kelompok kelas?`,
                  'Kasus 2: Tuliskan 2 kebiasaan harian di rumah yang ingin kamu tingkatkan agar sesuai dengan tuntunan pelajaran hari ini!',
                  'Diskusi Praktik: Susunlah langkah-langkah penerapan materi secara urut bersama teman kelompokmu!',
                  `Proyek Mini: Buatlah 1 slogan kalimat ajakan kebaikan atau peta konsep ringkas bertema "${input.materiPokok}"!`,
                ]
              : [
                  `Apa hal terpenting dan paling bermakna yang kamu pelajari selama membahas "${input.materiPokok}"?`,
                  'Tuliskan 3 langkah pembiasaan nyata di sekolah dan rumah yang akan kamu jalankan mulai pekan ini!',
                  'Tuliskan satu tantangan dalam mengamalkan materi ini dan bagaimana cara kamu mengatasinya!',
                  'Berikan umpan balik positif atas kekompakan dan kerja sama anggota kelompokmu!',
                ],
        catatanJawaban: `Tuliskan jawaban secara lengkap dan rapi pada ruang kerja di bawah ini atau di buku tugas ${input.mapel}.`,
      })),
      rubrikPenilaianLkpd:
        'Ketepatan Isi & Pemahaman Konsep (40%): ketepatan jawaban dan analisis kasus; Kerapian & Kejelasan Penyajian (30%): kelengkapan tulisan, tata bahasa, dan kerapian karya; Kerja Sama & Sikap Jujur (30%): kontribusi kelompok dan kemandirian mengerjakan (KKTP ≥ 75).',
    },
    lampiran9PengayaanRemedial: {
      pengantar: `Program pengayaan dan remedial merupakan layanan pembelajaran berdiferensiasi pada mata pelajaran ${input.mapel} (${input.kelas} ${input.jenjang}) setelah guru menganalisis hasil asesmen formatif, LKPD, dan evaluasi sumatif. Layanan ini memastikan seluruh murid tertuntaskan kompetensinya sesuai kemampuan masing-masing.`,
      programPengayaan: {
        sasaran: 'Murid yang telah mencapai atau melampaui Kriteria Ketercapaian Tujuan Pembelajaran (nilai ≥ 80).',
        tujuan: `Memperdalam pemahaman konseptual, hafalan dalil, kreativitas literasi keislaman, dan kepemimpinan teladan terkait materi "${input.materiPokok}".`,
        kegiatan: [
          'Menghafalkan dalil utama beserta terjemahannya dengan bacaan yang tartil, jelas, dan fasih.',
          `Membuat ringkasan kreatif, peta konsep, atau poster mini ajakan kebaikan bertema "${input.materiPokok}".`,
          'Bertindak sebagai tutor sebaya membantu teman yang masih berlatih membaca lafaz atau memahami konsep dasar.',
          'Mengisi jurnal pembiasaan kebaikan harian selama satu pekan di rumah dengan pemantauan orang tua.',
          'Menceritakan kembali hikmah materi atau keteladanan Islami pada kegiatan pembiasaan pagi kelas.',
        ],
        pelaksanaan:
          'Dilaksanakan melalui penugasan mandiri terstruktur atau proyek literasi pada waktu khusus tanpa membebani murid serta diberikan apresiasi bintang prestasi.',
      },
      programRemedial: {
        sasaran: 'Murid yang belum mencapai Kriteria Ketercapaian Tujuan Pembelajaran (nilai < 75).',
        tujuan: `Membantu murid menguasai kompetensi inti, istilah/bacaan pokok, dan contoh penerapan sederhana materi "${input.materiPokok}".`,
        kegiatan: [
          'Bimbingan kelompok kecil (3–5 murid) dengan penjelasan ulang bertahap menggunakan media visual konkret.',
          'Permainan kartu konsep berpasangan antara istilah inti, bacaan dalil, dan maknanya secara bertahap.',
          'Pendampingan pelafalan bacaan Arab atau urutan tata cara praktik dengan metode talqin perlahan.',
          'Latihan menjawab ulang soal evaluasi inti menggunakan kalimat petunjuk yang disederhanakan serta bimbingan guru.',
          'Umpan balik positif dan penguatan motivasi atas setiap kemajuan belajar yang ditunjukkan murid.',
        ],
        pelaksanaan:
          'Dilaksanakan di luar jam pelajaran inti atau pada sesi penguatan khusus selama 20–30 menit hingga murid mencapai ketuntasan minimal kategori Cakap (nilai ≥ 75).',
      },
      kolomRekap: ['No', 'Nama Murid', 'Nilai Awal', 'Jenis Layanan (Remedial/Pengayaan)', 'Bentuk Kegiatan', 'Nilai Akhir & Ket.'],
    },
    lampiran10GlosariumPustaka: {
      glosarium: [
        ...subj.glosariumExtra,
        { istilah: 'Capaian Pembelajaran (CP)', penjelasan: 'Kompetensi pembelajaran yang harus dicapai murid pada setiap fase perkembangan dalam Kurikulum Merdeka.' },
        { istilah: 'Tujuan Pembelajaran (TP)', penjelasan: 'Penjabaran kompetensi spesifik yang ingin dicapai murid dalam satu atau beberapa pertemuan.' },
        { istilah: 'Alur Tujuan Pembelajaran (ATP)', penjelasan: 'Rangkaian tujuan pembelajaran yang tersusun secara sistematis dan logis dari awal hingga akhir fase atau pertemuan.' },
        { istilah: 'Deep Learning', penjelasan: 'Pendekatan pembelajaran mendalam yang memadukan kesadaran penuh (mindful), kebermaknaan (meaningful), dan kegembiraan (joyful).' },
        { istilah: 'KKTP', penjelasan: 'Kriteria Ketercapaian Tujuan Pembelajaran sebagai tolok ukur ketercapaian kompetensi murid pada Kurikulum Merdeka.' },
        { istilah: 'LKPD', penjelasan: 'Lembar Kerja Peserta Didik yang memandu aktivitas eksplorasi, latihan, dan refleksi murid secara terstruktur.' },
        { istilah: 'Asesmen Formatif', penjelasan: 'Penilaian selama proses pembelajaran untuk memantau kemajuan belajar murid dan memberi umpan balik segera.' },
      ],
      daftarPustaka: [
        subj.pustaka1,
        'Kementerian Agama Republik Indonesia. (2022). Keputusan Menteri Agama (KMA) Nomor 347 Tahun 2022 tentang Pedoman Implementasi Kurikulum Merdeka pada Madrasah.',
        'Kementerian Agama Republik Indonesia. (2019). Al-Qur’an dan Terjemahannya (Edisi Penyempurnaan). Jakarta: Lajnah Pentashihan Mushaf Al-Qur’an.',
        'Badan Standar, Kurikulum, dan Asesmen Pendidikan. (2024). Panduan Pembelajaran dan Asesmen Kurikulum Merdeka. Jakarta: Kemendikbudristek.',
        'Kementerian Agama Republik Indonesia. (2019). Keputusan Menteri Agama (KMA) Nomor 183 Tahun 2019 tentang Kurikulum PAI dan Bahasa Arab pada Madrasah.',
      ],
      catatanPengesahan: `Modul Ajar ${input.mapel} (${input.jenjang} ${input.kelas}), LKPD, dan sepuluh perangkat lampiran ini telah disusun sesuai Kurikulum Merdeka serta disahkan untuk digunakan dalam kegiatan pembelajaran.`,
    },
  };

  return {
    ...content,
    kktp: buildAutoKktpFromModule(input, content),
  };
}

export function syncModulePertemuanConsistency(
  input: ModuleFormInput,
  content: GeneratedModuleContent,
): { input: ModuleFormInput; content: GeneratedModuleContent } {
  const count = sanitizePertemuanCount(input.pertemuanCount);
  const perMeetingAlokasi = getPerMeetingAlokasi(input.kelas);
  const normalizedAlokasi = normalizeAlokasiDisplay(input.alokasiWaktu, count, input.kelas);

  const rawMeetings = Array.isArray(content.pengalamanBelajar?.pertemuanList)
    ? content.pengalamanBelajar.pertemuanList
    : [];
  const rawTugas = Array.isArray(content.lampiran8Lkpd?.tugasPerPertemuan)
    ? content.lampiran8Lkpd.tugasPerPertemuan
    : [];
  const rawAtp =
    Array.isArray(content.desainPembelajaran?.alurTujuanPembelajaran) &&
    content.desainPembelajaran.alurTujuanPembelajaran.length > 0
      ? content.desainPembelajaran.alurTujuanPembelajaran
      : parseModuleLines(input.alurTujuanPembelajaran, []);

  const syncedAtp = syncAtpListForPertemuan(rawAtp, { ...input, pertemuanCount: count });
  const needTemplateFill = rawMeetings.length < count || rawTugas.length < count;

  const normalizedInputBase: ModuleFormInput = {
    ...input,
    pertemuanCount: count,
    alokasiWaktu: normalizedAlokasi,
    alurTujuanPembelajaran: syncedAtp.join('\n'),
  };

  const templateFallback = needTemplateFill
    ? buildSubjectAwareModuleTemplate(normalizedInputBase)
    : null;

  const syncedMeetings = Array.from({ length: count }, (_, idx) => {
    const existing = rawMeetings[idx];
    const fb =
      templateFallback?.pengalamanBelajar.pertemuanList[idx] ??
      templateFallback?.pengalamanBelajar.pertemuanList[0];
    if (existing) {
      const existingAlokasi = (existing.alokasiWaktu || '').trim();
      const isLegacyPerMeeting =
        /^(3|4)\s*JP\s*[×x]\s*35\s*Menit\s*(?:\(\s*(?:105|140)\s*Menit\s*\)|=\s*(?:105|140)\s*Menit)$/i.test(
          existingAlokasi,
        );
      return {
        ...existing,
        pertemuanKe: idx + 1,
        alokasiWaktu:
          !existingAlokasi || isLegacyPerMeeting
            ? fb?.alokasiWaktu || perMeetingAlokasi
            : existingAlokasi,
        pendahuluan: [...STANDARD_PENDAHULUAN_STEPS],
      };
    }
    return {
      ...fb!,
      pertemuanKe: idx + 1,
      alokasiWaktu: fb?.alokasiWaktu || perMeetingAlokasi,
      pendahuluan: [...STANDARD_PENDAHULUAN_STEPS],
    };
  });

  const syncedTugas = Array.from({ length: count }, (_, idx) => {
    const existing = rawTugas[idx];
    const fb =
      templateFallback?.lampiran8Lkpd.tugasPerPertemuan[idx] ??
      templateFallback?.lampiran8Lkpd.tugasPerPertemuan[0];
    if (existing) {
      return {
        ...existing,
        nomor: idx + 1,
      };
    }
    return {
      ...fb!,
      nomor: idx + 1,
    };
  });

  const nextContent: GeneratedModuleContent = {
    ...content,
    desainPembelajaran: {
      ...content.desainPembelajaran,
      alurTujuanPembelajaran: syncedAtp,
    },
    pengalamanBelajar: {
      ...content.pengalamanBelajar,
      pertemuanList: syncedMeetings,
    },
    lampiran8Lkpd: {
      ...content.lampiran8Lkpd,
      tugasPerPertemuan: syncedTugas,
    },
  };

  return {
    input: normalizedInputBase,
    content: nextContent,
  };
}
