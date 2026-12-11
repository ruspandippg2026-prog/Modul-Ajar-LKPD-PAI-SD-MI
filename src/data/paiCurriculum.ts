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

export function getSuggestedTujuanPembelajaran(
  mapel: string,
  kelas: string,
  materiPokok?: string,
): string {
  const topicLabel = materiPokok || 'materi pembelajaran';
  if (isBahasaArabMapel(mapel)) {
    return `Murid ${kelas} mampu melafalkan dan menghafalkan kosakata (mufradat) berharakat dengan makhraj yang benar, mempraktikkan dialog (hiwar) singkat, memahami teks bacaan (qira’ah), serta menyusun kalimat berbahasa Arab sederhana terkait topik "${topicLabel}".`;
  }
  return `Murid ${kelas} mampu memahami konsep pokok, menjelaskan pesan utama dan dalil terkait, serta mempraktikkan nilai keteladanan dari materi "${topicLabel}" melalui diskusi, karya kreatif, dan pembiasaan harian.`;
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
      : [input.tujuanPembelajaran];

  if (
    content.kktp &&
    content.kktp.materiPokok === input.materiPokok &&
    content.kktp.deskripsiKriteriaUmum.includes(input.mapel) &&
    content.kktp.daftarKktp.length === tpList.length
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
    materiPokok: input.materiPokok,
    kkmAtauBatasTuntas: 75,
    deskripsiKriteriaUmum: `Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) disusun otomatis mengacu pada Capaian Pembelajaran ${input.mapel} ${input.fase} (${input.kelas} Semester ${input.semester}) materi "${input.materiPokok}". Murid dinyatakan mencapai ketuntasan minimal apabila memenuhi kategori Cakap (skor 75–85) pada seluruh indikator tujuan pembelajaran.`,
    daftarKktp: tpList.map((tp, idx) => ({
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

export function getSuggestedAlokasi(pertemuan: PertemuanCount, kelas: string): string {
  const jpPerMeeting = kelas === 'Kelas 1' || kelas === 'Kelas 2' ? 3 : 4;
  const totalJp = jpPerMeeting * pertemuan;
  const totalMenit = totalJp * 35;
  return `${totalJp} JP × 35 Menit = ${totalMenit} Menit (${pertemuan}x Pertemuan)`;
}

export function createDefaultModuleInput(teacherName = '', schoolName = '', teacherNip = ''): ModuleFormInput {
  const resolvedSchool = schoolName || 'MIS Nurul Ulum';
  const inferredJenjang: JenjangType = /\b(SD|SDN|SDS|SDIT)\b/i.test(resolvedSchool) ? 'SD' : 'MI';
  return {
    jenjang: inferredJenjang,
    mapel: 'Pendidikan Agama Islam dan Budi Pekerti (PAI & BP)',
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
    kotaTanggal: 'Indonesia, November 2026',
    materiPokok: 'Teladan Mulia Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min)',
    capaianPembelajaran:
      'Murid memahami beberapa asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min), membaca dan menghafalkan artinya dengan baik, serta membiasakan perilaku menjaga kebersihan, kemandirian, kedamaian, dan saling menghormati dalam kehidupan sehari-hari.',
    tujuanPembelajaran:
      'Murid mampu menjelaskan arti lima Asmaulhusna beserta teladan akhlak mulianya melalui kegiatan diskusi, menghafal secara tartil, serta mempraktikkan sikap cinta damai dan menjaga kesucian diri di sekolah maupun di rumah.',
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

export const DEFAULT_SD_MI_MODULE_CONTENT: GeneratedModuleContent = {
  desainPembelajaran: {
    tujuanPembelajaran: [
      'Murid dapat menjelaskan pengertian dan arti lima Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min) dengan tepat melalui diskusi kelompok.',
      'Murid dapat melafalkan dan menghafalkan lima Asmaulhusna beserta artinya secara tartil dengan makhraj yang benar.',
      'Murid dapat mengidentifikasi contoh perilaku meneladani sifat Al-Malik, Al-Aziz, Al-Quddus, As-Salam, dan Al-Mu’min di lingkungan sekolah dan rumah.',
      'Murid dapat merancang karya kreatif berupa kartu kaligrafi atau poster mini akhlak mulia Asmaulhusna secara berkelompok.',
      'Murid dapat membiasakan sikap tertib, menjaga kebersihan kelas, menjaga lisan, dan menciptakan rasa aman bagi teman sebaya.',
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
        alokasiWaktu: '4 JP × 35 Menit (140 Menit)',
        tujuanKhusus:
          'Murid memahami arti lima Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min) dan mampu melafalkannya dengan tepat.',
        pendahuluan: [
          'Murid menjawab salam pembuka penuh semangat dari guru, membaca doa sebelum belajar bersama, serta melantunkan satu surah pendek juz amma.',
          'Murid menyimak apersepsi guru melalui tanya jawab ringan tentang nama-nama baik Allah Swt. dan mengaitkannya dengan kehidupan sehari-hari di sekolah.',
          'Murid memahami tujuan pembelajaran serta kesepakatan kelas yang disusun bersama guru.',
        ],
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
        alokasiWaktu: '4 JP × 35 Menit (140 Menit)',
        tujuanKhusus:
          'Murid mampu mempraktikkan contoh akhlak meneladani Asmaulhusna serta membuat karya poster/kaligrafi sederhana.',
        pendahuluan: [
          'Murid menjawab salam, berdoa bersama, serta melakukan murajaah hafalan lima Asmaulhusna beserta artinya.',
          'Murid menanggapi pertanyaan pemantik guru mengenai pengalaman berbuat baik dan menjaga kedamaian selama sepekan.',
          'Murid menyimak alur kegiatan proyek kreatif kelompok pada pertemuan kedua.',
        ],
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
      'Asesmen diagnostik dilaksanakan di awal pertemuan untuk memetakan kondisi sosial-emosional, gaya belajar (visual, auditori, kinestetik), kemampuan literasi huruf Hijaiyah, serta pengetahuan awal murid SD/MI mengenai Asmaulhusna. Data diagnostik membantu guru melakukan pembelajaran berdiferensiasi agar setiap murid terbantu sesuai kebutuhannya.',
    instrumenNonKognitif: [
      'Bagaimana perasaanmu saat mengikuti pelajaran Pendidikan Agama Islam hari ini? (Senang / Biasa Saja / Butuh Semangat)',
      'Kegiatan belajar apa yang paling kamu sukai di kelas? (Mendengarkan cerita, mewarnai/menggambar kaligrafi, atau diskusi bermain peran)',
      'Apakah kamu terbiasa membaca doa dan Al-Qur’an di rumah bersama orang tua?',
      'Siapa teman di kelas yang paling nyaman diajak bekerja sama saat tugas kelompok?',
    ],
    instrumenKognitif: [
      'Pernahkah kamu mendengar istilah Asmaulhusna? Sebutkan 2 contoh nama baik Allah Swt. yang sudah kamu ketahui!',
      'Bacalah lafaz Arab berikut dengan pelan: اَلْمَلِكُ – اَلْقُدُّوْسُ – اَلسَّلَامُ. Apakah kamu sudah lancar membacanya?',
      'Jika melihat teman sedang bersedih atau bertengkar di halaman sekolah, sikap apa yang sebaiknya kamu lakukan?',
      'Mengapa kita wajib menjaga kebersihan badan, pakaian, dan tempat salat sebelum beribadah kepada Allah Swt.?',
    ],
    tindakLanjutPemetaan:
      'Murid yang belum lancar membaca lafaz Arab diberikan pendampingan tutor sebaya dengan kartu huruf berharakat jelas. Murid yang sudah mahir diarahkan menjadi pemimpin kelompok kecil dan pengayaan hafalan dalil.',
  },
  lampiran2PenilaianSikap: {
    pengantar:
      'Penilaian non-tes dilakukan melalui observasi langsung perilaku spiritual dan sosial murid selama kegiatan pembelajaran berlangsung, mengacu pada Dimensi Profil Lulusan dan Profil Pelajar Rahmatan lil Alamin (Ta’addub, Qudwah, Tasamuh).',
    aspekSikap: [
      {
        aspek: 'Religius & Adab (Ta’addub)',
        indikator: 'Berdoa dengan khusyuk sebelum dan sesudah belajar serta bersikap santun kepada guru dan teman.',
        skor4: 'Selalu berdoa dengan khusyuk dan bersikap sangat santun tanpa perlu diingatkan.',
        skor3: 'Sering berdoa dengan tertib dan bersikap sopan saat berinteraksi.',
        skor2: 'Berdoa dan bersikap sopan apabila sesekali diingatkan guru.',
        skor1: 'Belum menunjukkan kekhusyukan berdoa dan masih perlu bimbingan adab intensif.',
      },
      {
        aspek: 'Cinta Damai & Aman (As-Salam / Al-Mu’min)',
        indikator: 'Menjaga ucapan yang baik, tidak mengganggu teman, serta membantu menciptakan suasana kelas yang nyaman.',
        skor4: 'Aktif menjaga kedamaian, menenangkan teman yang berselisih, dan selalu menjaga lisan.',
        skor3: 'Menjaga ucapan dengan baik serta tidak mengganggu ketertiban kelas.',
        skor2: 'Terkadang masih berselisih kecil namun mau segera meminta maaf.',
        skor1: 'Sering mengganggu teman dan memerlukan pendampingan khusus dalam pengendalian diri.',
      },
      {
        aspek: 'Kebersihan & Gotong Royong',
        indikator: 'Menjaga kebersihan meja/kelas dan aktif bekerja sama dalam kelompok.',
        skor4: 'Berinisiatif membersihkan kelas dan membagi peran tugas kelompok secara adil.',
        skor3: 'Ikut menjaga kebersihan lingkungan belajar dan mengerjakan bagian tugasnya.',
        skor2: 'Membersihkan kelas atau berdiskusi hanya ketika diminta oleh teman/guru.',
        skor1: 'Kurang peduli pada kebersihan sekitar dan enggan bekerja sama dalam kelompok.',
      },
    ],
    jurnalObservasiKeterangan:
      'Guru mencatat kejadian menonjol (positif maupun perilaku yang perlu pembinaan) pada buku catatan sikap harian sebagai bahan tindak lanjut pembinaan karakter dan komunikasi dengan wali murid.',
  },
  lampiran3AsesmenFormatif: {
    pengantar:
      'Asesmen formatif difokuskan pada keterampilan melafalkan, menghafalkan lima Asmaulhusna beserta artinya secara tartil, serta kemampuan mempraktikkan sikap meneladani Asmaulhusna dalam simulasi kehidupan sehari-hari.',
    rubrikPraktik: [
      {
        kriteria: 'Ketepatan Makhraj & Tajwid Pelafalan',
        sangatBaik: 'Melafalkan seluruh 5 Asmaulhusna dengan makhraj huruf dan harakat sangat tepat serta fasih.',
        baik: 'Melafalkan 5 Asmaulhusna dengan benar, terdapat 1 kekeliruan ringan panjang-pendek.',
        cukup: 'Mampu melafalkan 3–4 Asmaulhusna dengan bantuan sesekali dari guru.',
        perluBimbingan: 'Masih kesulitan melafalkan lafaz Asmaulhusna dan membutuhkan bimbingan talqin langsung.',
      },
      {
        kriteria: 'Kelancaran Hafalan Lafaz dan Arti',
        sangatBaik: 'Hafal seluruh 5 Asmaulhusna beserta artinya dengan lancar tanpa ragu.',
        baik: 'Hafal seluruh lafaz dan arti dengan sedikit jeda mengingat.',
        cukup: 'Hafal 3 Asmaulhusna beserta artinya secara tepat.',
        perluBimbingan: 'Baru hafal 1–2 Asmaulhusna, perlu pengulangan dengan kartu baca.',
      },
      {
        kriteria: 'Kreativitas & Kerapian Karya Poster Mini',
        sangatBaik: 'Tulisan kaligrafi rapi, pesan akhlak sangat jelas, dan komposisi warna serasi.',
        baik: 'Tulisan rapi, pesan akhlak sesuai tema, dan warna menarik.',
        cukup: 'Tulisan cukup terbaca namun pesan ajakan kebaikan belum lengkap.',
        perluBimbingan: 'Karya belum selesai atau tulisan kurang terbaca, perlu arahan langkah kerja.',
      },
    ],
    panduanPenilaianHarian:
      'Nilai Formatif Keterampilan = (Total Skor Perolehan ÷ 12) × 100. Murid dinyatakan tuntas keterampilan apabila mencapai skor minimal 75 dengan kategori Baik.',
  },
  lampiran4AsesmenSumatif: {
    pengantar:
      'Asesmen sumatif dilaksanakan pada akhir rangkaian pertemuan untuk mengukur ketercapaian seluruh Tujuan Pembelajaran secara menyeluruh melalui kisi-kisi soal, soal pilihan ganda, soal uraian HOTS, serta pedoman penskoran yang objektif.',
    kisiKisi: [
      {
        no: 1,
        indikator: 'Menentukan arti Asmaulhusna Al-Malik, Al-Aziz, Al-Quddus, As-Salam, dan Al-Mu’min.',
        levelKognitif: 'C1 – C2 (Memahami)',
        bentukSoal: 'Pilihan Ganda (No. 1–3)',
      },
      {
        no: 2,
        indikator: 'Mengidentifikasi contoh perilaku meneladani sifat As-Salam dan Al-Quddus di sekolah.',
        levelKognitif: 'C3 (Menerapkan)',
        bentukSoal: 'Pilihan Ganda (No. 4–5) & Uraian (No. 1)',
      },
      {
        no: 3,
        indikator: 'Menganalisis hikmah membiasakan akhlak mulia Asmaulhusna dalam kehidupan bermasyarakat.',
        levelKognitif: 'C4 (Menganalisis)',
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
      'Skor PG (5 soal × 10 = 50) + Skor Uraian (3 soal × 10 = 30) = Skor Maksimal 80. Nilai Akhir = (Total Skor Perolehan ÷ 80) × 100.',
  },
  lampiran5Refleksi: {
    pengantar:
      'Refleksi dan umpan balik menjadi sarana penting bagi guru dan murid untuk mengevaluasi ketercapaian proses belajar secara jujur, bermakna, dan menyenangkan guna perbaikan pembelajaran pada pertemuan berikutnya.',
    refleksiPesertaDidik: [
      'Bagian pelajaran mana tentang Asmaulhusna yang paling mudah kamu pahami dan paling berkesan hari ini?',
      'Asmaulhusna manakah yang sudah berhasil kamu hafalkan beserta artinya dengan lancar?',
      'Kebaikan nyata apa yang akan kamu biasakan di rumah dan sekolah mulai hari ini setelah mempelajari materi ini?',
      'Apakah masih ada kata atau makna Asmaulhusna yang ingin kamu tanyakan lebih lanjut kepada guru?',
    ],
    refleksiPendidik: [
      'Apakah seluruh murid terlibat aktif dan gembira selama mengikuti kegiatan Memahami, Mengaplikasikan, dan Refleksi?',
      'Apakah alokasi waktu pada tiap pertemuan sudah mencukupi untuk pendampingan membaca lafaz Arab secara merata?',
      'Murid mana saja yang sudah melampaui KKTP dan murid mana yang masih membutuhkan bimbingan remedial?',
      'Perbaikan metode atau media apa yang perlu disiapkan pada materi pembelajaran selanjutnya?',
    ],
    lembarUmpanBalikTeman: [
      'Teman kelompok saya aktif membantu menghafal dan membaca Asmaulhusna dengan sabar.',
      'Teman saya berbicara dengan sopan dan mendengarkan pendapat anggota kelompok lain.',
      'Kami menyelesaikan karya poster mini tepat waktu dengan pembagian tugas yang adil.',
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
      'Asmaulhusna berasal dari dua kata bahasa Arab, yaitu Al-Asma (nama-nama) dan Al-Husna (yang baik dan indah). Jadi, Asmaulhusna adalah nama-nama Allah Swt. yang paling baik, indah, dan agung yang mencerminkan kesempurnaan sifat-sifat-Nya. Mengenal Asmaulhusna merupakan fondasi utama dalam akidah Islam karena menumbuhkan rasa cinta, harap, takut, dan ketergantungan hanya kepada Allah Swt.',
      'Pertama, Al-Malik (المَلِكُ) berarti Allah Swt. Maha Raja yang menguasai seluruh alam semesta secara mutlak. Manusia hanya diberi amanah sementara di bumi, sehingga tidak boleh bersikap sombong atau sewenang-wenang. Kedua, Al-Aziz (العَزِيْزُ) berarti Maha Mulia dan Maha Perkasa; murid meneladaninya dengan bersikap tangguh, mandiri, percaya diri, dan menjaga kehormatan diri dari perbuatan dosa.',
      'Ketiga, Al-Quddus (القُدُّوْسُ) berarti Allah Swt. Maha Suci dari segala cacat dan kekurangan. Keteladanan murid tampak dari menjaga kesucian hati dari iri dengki serta menjaga kebersihan badan, pakaian, kelas, dan tempat ibadah. Keempat, As-Salam (السَّلَامُ) berarti Maha Pemberi Keselamatan dan Kedamaian, dan kelima, Al-Mu’min (المُؤْمِنُ) berarti Maha Pemberi Keamanan sehingga murid wajib menjaga lisan dan tangannya agar tidak menyakiti siapa pun.',
    ],
    tajwidAtauKonsepKunci: [
      'Al-Malik (Alif Lam Qamariyah): Huruf Lam dibaca jelas karena bertemu huruf Mim.',
      'Al-Quddus (Alif Lam Qamariyah & Mad Arid Lissukun jika waqaf): Huruf Qaf dan Dal bertasydid dibaca mantap dan ditekan.',
      'As-Salam (Alif Lam Syamsiyah): Huruf Lam tidak dibaca jelas, melainkan melebur langsung ke huruf Sin yang bertasydid.',
      'Al-Mu’min (Hamzah Sukun): Bunyi hamzah mati setelah huruf Mim dibaca tegas tanpa memantul (bukan qalqalah).',
    ],
    implementasiKehidupan: [
      'Menjadi pemimpin atau ketua kelompok yang adil, rendah hati, dan bertanggung jawab (teladan Al-Malik).',
      'Berani membela kebenaran, sabar menahan amarah, dan tidak mudah putus asa dalam belajar (teladan Al-Aziz).',
      'Membiasakan berwudu dengan sempurna, membuang sampah pada tempatnya, dan menjaga kebersihan masjid/musala (teladan Al-Quddus).',
      'Menebarkan salam, ramah kepada sesama, dan mendamaikan teman yang berselisih (teladan As-Salam).',
      'Bersikap jujur, menjaga rahasia/barang titipan teman, dan menghindari perundungan di sekolah (teladan Al-Mu’min).',
    ],
  },
  lampiran7MediaDigital: {
    pengantar:
      'Pemanfaatan media digital dirancang untuk mendukung pembelajaran mendalam (Deep Learning) secara visual, auditori, dan interaktif agar murid SD/MI lebih cepat menghafal dan menghayati makna Asmaulhusna.',
    daftarMedia: [
      {
        namaMedia: 'Audio Murottal & Lagu Edukasi Asmaulhusna',
        jenis: 'Media Audio / Video',
        kegunaanDalamKelas: 'Membantu murid menirukan pelafalan Asmaulhusna dengan makhraj yang tepat dan irama yang gembira.',
        tautanAtauSumber: 'Platform Rumah Belajar / Video Edukasi PAI SD/MI Terverifikasi',
      },
      {
        namaMedia: 'Kartu Flash Digital & Poster Interaktif (Canva)',
        jenis: 'Media Visual Grafis',
        kegunaanDalamKelas: 'Menampilkan lafaz Arab, arti, serta ilustrasi perilaku terpuji untuk permainan mencocokkan kartu.',
        tautanAtauSumber: 'Slide Presentasi Guru & Galeri Poster Kelas',
      },
      {
        namaMedia: 'Al-Qur’an Digital Kemenag RI',
        jenis: 'Aplikasi / Web Referensi',
        kegunaanDalamKelas: 'Menampilkan Q.S. Al-A’raf ayat 180 beserta terjemahan resmi dan tafsir ringkas Kementerian Agama.',
        tautanAtauSumber: 'https://quran.kemenag.go.id',
      },
      {
        namaMedia: 'Kuis Interaktif Kelas (Wordwall / Quizizz)',
        jenis: 'Evaluasi Gamifikasi',
        kegunaanDalamKelas: 'Menguji pemahaman arti dan contoh sikap Asmaulhusna secara menyenangkan di akhir pembelajaran.',
        tautanAtauSumber: 'Tautan Kuis Buatan Guru pada Proyektor / Gawai Kelas',
      },
    ],
    panduanPemanfaatanAman:
      'Guru mendampingi penuh penggunaan perangkat digital di kelas, memastikan konten bebas iklan negatif, serta menyeimbangkan aktivitas layar dengan interaksi langsung, hafalan lisan, dan karya manual di atas kertas.',
  },
  lampiran8Lkpd: {
    judulLkpd: 'Lembar Kerja Peserta Didik (LKPD): Meneladani Kemuliaan Lima Asmaulhusna',
    pengantar:
      'LKPD ini disusun berbasis pembelajaran aktif agar murid mampu memahami lafaz dan arti lima Asmaulhusna sekaligus menghubungkannya dengan sikap nyata di sekolah dan di rumah.',
    petunjukBelajar: [
      'Awali kegiatan belajar dengan membaca Basmalah dan doa memohon ilmu yang bermanfaat.',
      'Tulislah identitas nama, kelas, dan nama kelompokmu pada kotak yang telah disediakan.',
      'Bacalah setiap instruksi tugas secara teliti dan diskusikan bersama anggota kelompok dengan santun.',
      'Kerjakan bagian tugas mandiri dengan jujur, rapi, dan penuh tanggung jawab.',
    ],
    tugasPerPertemuan: [
      {
        nomor: 1,
        judulAktivitas: 'Pertemuan 1 — Mencocokkan Lafaz, Arti, dan Sikap Teladan',
        instruksi: 'Pasangkan dan jelaskan arti dari lima Asmaulhusna berikut serta tuliskan satu contoh perbuatan baiknya!',
        daftarSoal: [
          'اَلْمَلِكُ (Al-Malik) artinya .............................. | Contoh sikap: ..............................',
          'اَلْعَزِيْزُ (Al-Aziz) artinya .............................. | Contoh sikap: ..............................',
          'اَلْقُدُّوْسُ (Al-Quddus) artinya .............................. | Contoh sikap: ..............................',
          'اَلسَّلَامُ (As-Salam) artinya .............................. | Contoh sikap: ..............................',
          'اَلْمُؤْمِنُ (Al-Mu’min) artinya .............................. | Contoh sikap: ..............................',
        ],
        catatanJawaban: 'Tuliskan jawaban rapi atau susun dalam tabel kerja kelompok di buku tugas PAI.',
      },
      {
        nomor: 2,
        judulAktivitas: 'Pertemuan 2 — Studi Kasus & Rancangan Poster Akhlak Mulia',
        instruksi: 'Diskusikan permasalahan berikut bersama kelompokmu lalu buatlah poster mini ajakan berakhlak mulia!',
        daftarSoal: [
          'Kasus 1: Di sudut kelas terdapat sampah kertas berserakan dan tidak ada yang mau mengambilnya. Asmaulhusna apa yang seharusnya kita teladani dan tindakan nyata apa yang kamu lakukan?',
          'Kasus 2: Dua temanmu bertengkar karena berebut alat tulis saat jam istirahat. Bagaimana cara mendamaikan mereka sesuai teladan As-Salam dan Al-Mu’min?',
          'Proyek Mini: Buatlah 1 kalimat ajakan kebaikan (slogan Islami) dan hiaslah dengan kaligrafi sederhana Asmaulhusna pilihan kelompokmu!',
        ],
        catatanJawaban: 'Hasil poster mini dipresentasikan pada sesi Gallery Walk dan dinilai menggunakan rubrik produk.',
      },
    ],
    rubrikPenilaianLkpd:
      'Ketepatan Isi & Pemahaman Konsep (40%), Kerapian & Kejelasan Tulisan/Karya (30%), Kerja Sama & Sikap Jujur Saat Mengerjakan (30%).',
  },
  lampiran9PengayaanRemedial: {
    pengantar:
      'Program pengayaan dan remedial dilaksanakan sebagai bentuk layanan pembelajaran berdiferensiasi setelah guru menganalisis hasil asesmen formatif dan sumatif murid agar seluruh peserta didik mencapai kompetensi optimal sesuai kemampuan masing-masing.',
    programPengayaan: {
      sasaran: 'Murid yang telah mencapai atau melampaui Kriteria Ketercapaian Tujuan Pembelajaran (nilai ≥ 80).',
      tujuan: 'Memperluas wawasan keagamaan, hafalan dalil naqli, serta mengasah kepemimpinan dan keteladanan akhlak di kelas.',
      kegiatan: [
        'Menghafalkan Q.S. Al-A’raf ayat 180 beserta terjemahannya dengan bacaan tartil.',
        'Membuat buku saku mini berisi 10 Asmaulhusna tambahan beserta gambar ilustrasi akhlak mulia.',
        'Bertindak sebagai tutor sebaya membantu teman yang masih berlatih melafalkan huruf Arab Asmaulhusna.',
        'Menuliskan catatan jurnal kebaikan harian selama satu pekan di rumah.',
      ],
      pelaksanaan:
        'Dilaksanakan pada waktu khusus atau penugasan mandiri terstruktur di luar jam inti tanpa membebani murid, disertai apresiasi bintang prestasi pada buku penghubung.',
    },
    programRemedial: {
      sasaran: 'Murid yang belum mencapai Kriteria Ketercapaian Tujuan Pembelajaran (nilai < 75).',
      tujuan: 'Membantu murid menguasai kompetensi dasar pelafalan, arti lima Asmaulhusna, dan contoh perilaku sederhananya.',
      kegiatan: [
        'Bimbingan individual atau kelompok kecil (3–5 murid) dengan metode talqin pelafalan perlahan.',
        'Permainan kartu bergambar pasangan lafaz Arab dan arti Bahasa Indonesia.',
        'Latihan menjawab ulang soal evaluasi dengan penyederhanaan kalimat dan pendampingan langkah demi langkah.',
        'Pemberian umpan balik langsung dan motivasi positif atas setiap kemajuan kecil murid.',
      ],
      pelaksanaan:
        'Dilaksanakan setelah jam pelajaran atau pada sesi penguatan khusus hingga murid mampu melafalkan dan memahami arti lima Asmaulhusna minimal dengan kategori Cukup/Baik.',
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

function getPerMeetingAlokasi(kelas: string): string {
  const jp = kelas === 'Kelas 1' || kelas === 'Kelas 2' ? 3 : 4;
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
        pendahuluan: spec.pendahuluan,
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
      pendahuluan: [
        'Murid menjawab salam, berdoa sebelum belajar, dan melakukan murajaah cepat lima Asmaulhusna.',
        'Murid mendiskusikan kembali pengalaman menerapkan satu kebaikan di rumah bersama orang tua.',
        'Murid menyimak aturan kegiatan simulasi peran dan evaluasi akhir pertemuan ketiga.',
      ],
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
        instruksi: 'Tuliskan hasil refleksi praktik bermain peran dan komitmen akhlakmu selama sepekan!',
        daftarSoal: [
          'Peran akhlak Asmaulhusna apa yang paling berkesan saat dipraktikkan bersama kelompokmu?',
          'Tuliskan 3 kebiasaan baik di sekolah dan rumah yang menunjukkan keteladanan sifat Al-Quddus dan As-Salam!',
          'Berikan penilaian jujur atas kerja sama kelompokmu hari ini!',
        ],
        catatanJawaban: 'Serahkan lembar catatan komitmen kepada guru untuk dipantau bersama orang tua.',
      },
    ].slice(0, meetingCount);

    const content: GeneratedModuleContent = {
      ...DEFAULT_SD_MI_MODULE_CONTENT,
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

  if (profile.key === 'bahasa-arab') {
    const ar = buildArabicTopicAssets(input.materiPokok, input.kelas);
    const content: GeneratedModuleContent = {
      desainPembelajaran: {
        tujuanPembelajaran: [
          `Murid dapat menyimak (istima’) dan menirukan pelafalan kosakata (mufradat) berharakat tentang "${input.materiPokok}" dengan makhraj yang benar.`,
          `Murid dapat menghafalkan serta menyebutkan arti kosakata kunci Bahasa Arab terkait "${input.materiPokok}" secara tepat.`,
          `Murid dapat mempraktikkan percakapan (kalam/hiwar) sederhana berpasangan secara santun dan percaya diri.`,
          `Murid dapat membaca nyaring (qira’ah) kalimat pendek berbahasa Arab berharakat dengan intonasi yang tepat.`,
          `Murid dapat menyalin, melengkapi, dan merangkai kata/kalimat Bahasa Arab sederhana (kitabah) tentang "${input.materiPokok}".`,
        ],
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
              'Murid menyimak tujuan belajar serta target penguasaan mufradat pada pertemuan pertama.',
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
        pengantar: `Asesmen diagnostik dilaksanakan pada awal pembelajaran Bahasa Arab ${input.kelas} MI untuk memetakan kemampuan dasar membaca huruf hijaiyah berharakat, kepekaan menyimak bunyi Arab, dan kesiapan belajar murid pada topik "${input.materiPokok}".`,
        instrumenNonKognitif: [
          'Apakah kamu merasa senang dan bersemangat saat belajar Bahasa Arab hari ini?',
          'Kegiatan belajar Bahasa Arab mana yang paling kamu sukai? (Menyanyi kosakata, bermain kartu kata, atau praktik dialog berpasangan)',
          'Apakah kamu sudah terbiasa membaca Iqra’/Al-Qur’an atau tulisan Arab berharakat di rumah?',
          'Siapa teman yang paling nyaman diajak berlatih percakapan (hiwar) di kelas?',
        ],
        instrumenKognitif: [
          `Sebutkan 2 kosakata Bahasa Arab yang sudah kamu ketahui terkait topik "${input.materiPokok}"!`,
          'Bacalah lafaz berharakat berikut dengan pelan: أَهْلًا وَسَهْلًا – اِسْمِيْ – مَدْرَسَةٌ. Apakah huruf dan harakatnya terbaca jelas?',
          'Tuliskan kembali kata "كِتَابٌ" (kitābun) dengan harakat yang lengkap dan rapi!',
          'Jika temanmu menyapa dengan "صَبَاحُ الْخَيْرِ" (Ṣabāḥul-khair), bagaimana balasan yang tepat?',
        ],
        tindakLanjutPemetaan:
          'Murid yang masih membutuhkan bimbingan membaca huruf hijaiyah bersambung didampingi dengan kartu baca bertahap dan tutor sebaya. Murid yang sudah lancar diarahkan memimpin praktik hiwar serta pengayaan menyusun kalimat.',
      },
      lampiran2PenilaianSikap: {
        pengantar: `Penilaian non-tes dilakukan melalui observasi sikap religius, kesantunan berkomunikasi, dan kerja sama murid selama pembelajaran Bahasa Arab MI (${input.kelas} Semester ${input.semester}).`,
        aspekSikap: [
          {
            aspek: 'Adab & Antusiasme Berdoa (Ta’addub)',
            indikator: 'Menjawab salam Bahasa Arab dengan santun serta berdoa sebelum dan sesudah belajar dengan khusyuk.',
            skor4: 'Selalu menjawab salam Arab, berdoa khusyuk, dan bersikap sangat santun kepada guru serta teman.',
            skor3: 'Sering berdoa tertib dan menyapa dengan sopan saat pembelajaran berlangsung.',
            skor2: 'Menjawab salam atau berdoa dengan tertib setelah sesekali diingatkan guru.',
            skor1: 'Belum menunjukkan kekhusyukan berdoa dan perlu bimbingan adab belajar.',
          },
          {
            aspek: 'Percaya Diri & Santun Berbicara (Kalam)',
            indikator: 'Berani mencoba melafalkan mufradat dan praktik dialog tanpa mengejek kesalahan teman.',
            skor4: 'Sangat percaya diri mempraktikkan hiwar dan aktif menyemangati teman dengan santun.',
            skor3: 'Berani berbicara sesuai giliran dan menghargai teman yang sedang praktik.',
            skor2: 'Mau berlatih berbicara apabila didampingi pasangan atau dibimbing guru.',
            skor1: 'Masih enggan berbicara dan memerlukan motivasi personal untuk melafalkan kata.',
          },
          {
            aspek: 'Kolaborasi & Ketelitian (Gotong Royong)',
            indikator: 'Bekerja sama dalam permainan kartu mufradat dan mengerjakan LKPD kitabah dengan rapi.',
            skor4: 'Aktif berbagi peran dalam kelompok serta mengerjakan tulisan Arab sangat rapi dan jujur.',
            skor3: 'Ikut berdiskusi kelompok dan menyelesaikan LKPD tepat waktu.',
            skor2: 'Terlibat dalam diskusi kelompok hanya ketika diminta oleh guru atau ketua kelompok.',
            skor1: 'Kurang fokus saat kerja kelompok dan tulisan LKPD belum selesai.',
          },
        ],
        jurnalObservasiKeterangan:
          'Guru mencatat perkembangan keberanian berbahasa Arab, adab menyimak teman, dan sikap kerja sama murid sebagai bahan pembinaan karakter serta laporan wali murid.',
      },
      lampiran3AsesmenFormatif: {
        pengantar: `Asesmen formatif Bahasa Arab MI (${input.kelas}) menilai empat keterampilan kebahasaan inti: pelafalan mufradat (Istima’/Makhraj), kelancaran percakapan & bacaan (Kalam/Qira’ah), serta ketepatan menulis huruf Arab berharakat (Kitabah).`,
        rubrikPraktik: [
          {
            kriteria: 'Ketepatan Pelafalan Mufradat & Makhraj (Istima’)',
            sangatBaik: 'Melafalkan seluruh mufradat dengan makhraj huruf dan panjang-pendek harakat sangat tepat.',
            baik: 'Melafalkan sebagian besar mufradat dengan benar, hanya 1–2 kekeliruan ringan panjang-pendek.',
            cukup: 'Mampu melafalkan mufradat dasar dengan bimbingan langsung dari guru.',
            perluBimbingan: 'Masih kesulitan membedakan bunyi huruf dan harakat, perlu latihan talqin perlahan.',
          },
          {
            kriteria: 'Kelancaran Praktik Hiwar (Kalam) & Membaca (Qira’ah)',
            sangatBaik: 'Mempraktikkan dialog dan membaca teks berharakat sangat lancar, intonasi tepat, dan percaya diri.',
            baik: 'Mempraktikkan dialog dan membaca cukup lancar dengan sedikit jeda mengingat.',
            cukup: 'Mampu membaca dan berdialog singkat sambil melihat catatan mufradat.',
            perluBimbingan: 'Belum lancar merangkai kalimat dialog maupun membaca teks Arab berharakat.',
          },
          {
            kriteria: 'Kerapian Menulis Arab & Harakat (Kitabah)',
            sangatBaik: 'Tulisan Arab dari kanan ke kiri sangat rapi, huruf bersambung tepat, dan harakat lengkap.',
            baik: 'Tulisan Arab rapi dan terbaca jelas dengan 1–2 kekurangan harakat.',
            cukup: 'Tulisan Arab cukup terbaca namun penyambungan huruf dan harakat belum konsisten.',
            perluBimbingan: 'Masih kesulitan menyambung huruf hijaiyah dan menuliskan harakat dengan benar.',
          },
        ],
        panduanPenilaianHarian:
          'Nilai Formatif Kebahasaan = (Total Skor Perolehan ÷ 12) × 100. Murid dinyatakan tuntas keterampilan berbahasa apabila mencapai skor minimal 75 (kategori Baik).',
      },
      lampiran4AsesmenSumatif: {
        pengantar: `Asesmen sumatif Bahasa Arab MI dirancang untuk mengukur penguasaan mufradat, pemahaman hiwar/qira’ah, dan kemampuan menulis kalimat sederhana pada materi "${input.materiPokok}".`,
        kisiKisi: [
          {
            no: 1,
            indikator: `Menentukan arti kosakata (mufradat) Bahasa Arab terkait "${input.materiPokok}".`,
            levelKognitif: 'C1 – C2 (Memahami)',
            bentukSoal: 'Pilihan Ganda (No. 1–2)',
          },
          {
            no: 2,
            indikator: 'Melengkapi ungkapan sapaan dan percakapan (hiwar) sederhana secara tepat.',
            levelKognitif: 'C3 (Menerapkan)',
            bentukSoal: 'Pilihan Ganda (No. 3–5) & Uraian (No. 1–2)',
          },
          {
            no: 3,
            indikator: 'Menganalisis kaidah kalimat (tarkib) sederhana dan pembiasaan berbahasa Arab di madrasah.',
            levelKognitif: 'C4 (Menganalisis)',
            bentukSoal: 'Uraian HOTS (No. 3)',
          },
        ],
        soalPilihanGanda: ar.pg,
        soalUraian: ar.uraian,
        rumusNilaiAkhir:
          'Skor PG (5 soal × 10 = 50) + Skor Uraian (3 soal × 10 = 30) = Skor Maksimal 80. Nilai Akhir = (Total Skor Perolehan ÷ 80) × 100.',
      },
      lampiran5Refleksi: {
        pengantar: `Refleksi pembelajaran Bahasa Arab membantu guru dan murid ${input.kelas} MI mengevaluasi penguasaan kosakata, keberanian berdialog, serta kesenangan belajar di kelas.`,
        refleksiPesertaDidik: [
          `Kosakata (mufradat) Bahasa Arab mana dari topik "${input.materiPokok}" yang paling mudah kamu hafalkan hari ini?`,
          'Bagian kegiatan mana yang paling kamu sukai: menyimak, praktik dialog (hiwar), membaca (qira’ah), atau menulis (kitabah)?',
          'Kalimat Bahasa Arab apa yang akan kamu coba ucapkan kepada teman atau orang tua di rumah hari ini?',
          'Adakah huruf, harakat, atau arti kata yang masih ingin kamu tanyakan kepada guru?',
        ],
        refleksiPendidik: [
          'Apakah seluruh murid aktif menyimak dan berpartisipasi dalam pelafalan mufradat serta praktik hiwar?',
          'Apakah metode bermain kartu kata dan dialog berpasangan efektif membantu murid memahami makna kosakata?',
          'Murid mana saja yang sudah tuntas keempat maharah dan siapa yang perlu pendampingan membaca/menulis Arab?',
          'Perbaikan media audio atau alat peraga apa yang perlu disiapkan untuk pertemuan Bahasa Arab berikutnya?',
        ],
        lembarUmpanBalikTeman: [
          'Teman pasangan saya melafalkan kosakata Arab dengan jelas dan sabar saat berlatih dialog.',
          'Teman saya mau saling mengoreksi bacaan dan tulisan Arab dengan cara yang sopan.',
          'Kami menyelesaikan permainan kartu mufradat dan LKPD tepat waktu dengan kerja sama yang baik.',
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
          `Pembelajaran Bahasa Arab pada topik "${input.materiPokok}" di ${input.kelas} Semester ${semText} dirancang mengacu pada KMA 183 Tahun 2019 dan KMA 347 Tahun 2022 melalui empat keterampilan berbahasa yang terpadu, yaitu Istima’ (menyimak), Kalam (berbicara), Qira’ah (membaca), dan Kitabah (menulis). Pengenalan kosakata diawali dari bunyi dan pelafalan berulang agar murid akrab dengan intonasi bahasa Arab yang benar.`,
          'Pada tahap pemahaman bacaan dan dialog (hiwar), murid dilatih mengenali makna kata kunci serta struktur kalimat sederhana sesuai fase perkembangannya. Penggunaan kata tunjuk (isim isyarah), kata tanya (adatul istifham), dan kata ganti (dhamir) dipraktikkan langsung dalam konteks percakapan nyata di lingkungan kelas dan madrasah.',
          'Pada tahap penguasaan tulisan (kitabah), murid dibiasakan menulis huruf Arab dari arah kanan ke kiri dengan memperhatikan bentuk huruf di awal, tengah, dan akhir kata serta kelengkapan harakatnya. Dengan mengaitkan latihan menulis dan berbicara sehari-hari, murid tidak hanya menghafal kata secara pasif tetapi mampu menggunakannya secara aktif.',
        ],
        tajwidAtauKonsepKunci: ar.mufradat,
        implementasiKehidupan: [
          'Membiasakan mengucapkan salam serta sapaan Bahasa Arab sederhana (ṣabāḥul-khair, ahlan wa sahlan) saat bertemu guru dan teman.',
          'Menempelkan label kosakata Arab pada benda-benda di kelas atau meja belajar di rumah untuk mempermudah hafalan harian.',
          'Berlatih dialog singkat bersama teman sebangku sebelum pelajaran dimulai.',
          'Membiasakan menulis tanggal dan judul pelajaran menggunakan tulisan Arab yang rapi dan berharakat.',
          'Menunjukkan sikap santun, sabar, dan tidak menertawakan teman yang sedang belajar melafalkan Bahasa Arab.',
        ],
      },
      lampiran7MediaDigital: {
        pengantar: `Media digital Bahasa Arab dipilih untuk melatih kepekaan menyimak (istima’), memperkaya visualisasi mufradat, dan memotivasi murid ${input.kelas} MI berlatih secara interaktif.`,
        daftarMedia: [
          {
            namaMedia: `Audio Pelafalan Mufradat & Hiwar "${input.materiPokok}"`,
            jenis: 'Media Audio Pembelajaran',
            kegunaanDalamKelas: 'Memberikan model pelafalan makhraj, harakat, dan intonasi dialog Arab yang akurat.',
            tautanAtauSumber: 'Audio Guru / Bahan Ajar Digital Kemenag RI',
          },
          {
            namaMedia: 'Kartu Flash Bergambar Mufradat Arab (Canva / Slide)',
            jenis: 'Media Visual Grafis',
            kegunaanDalamKelas: 'Menghubungkan gambar konkret dengan tulisan Arab berharakat tanpa menerjemahkan secara kaku.',
            tautanAtauSumber: 'Slide Presentasi & Kartu Kata Kelas MI',
          },
          {
            namaMedia: 'Buku Digital Bahasa Arab MI (KMA 183 / Kemenag RI)',
            jenis: 'Buku Sekolah Elektronik (BSE)',
            kegunaanDalamKelas: 'Menyediakan teks hiwar, qira’ah, dan latihan tarkib standar kurikulum madrasah.',
            tautanAtauSumber: 'https://sikurma.kemenag.go.id',
          },
          {
            namaMedia: 'Game Mencocokkan Mufradat & Kuis Interaktif',
            jenis: 'Evaluasi Gamifikasi',
            kegunaanDalamKelas: 'Menguji penguasaan arti kosakata dan melengkapi dialog rumpang secara menyenangkan.',
            tautanAtauSumber: 'Media Interaktif Terpadu pada Modul Ajar',
          },
        ],
        panduanPemanfaatanAman:
          'Guru memandu pemutaran audio dan aktivitas layar di kelas agar seimbang dengan latihan pelafalan lisan berpasangan serta latihan menulis Arab manual di buku tulis.',
      },
      lampiran8Lkpd: {
        judulLkpd: `Lembar Kerja Peserta Didik (LKPD) Bahasa Arab: ${input.materiPokok}`,
        pengantar: `LKPD Bahasa Arab ini melatih murid ${input.kelas} Semester ${semText} menguasai kosakata berharakat, percakapan sederhana, bacaan qira’ah, dan keterampilan menulis Arab.`,
        petunjukBelajar: [
          'Awali belajar dengan membaca Basmalah dan doa memohon kemudahan memahami Bahasa Arab.',
          'Tulislah nama lengkap, kelas, dan nama kelompokmu pada kolom identitas.',
          'Perhatikan arah penulisan huruf Arab dari kanan ke kiri beserta kelengkapan harakatnya.',
          'Berlatihlah mengucapkan setiap kata/dialog dengan suara jelas bersama teman kelompokmu.',
        ],
        tugasPerPertemuan: Array.from({ length: meetingCount }, (_, idx) => {
          if (idx === 0) {
            return {
              nomor: 1,
              judulAktivitas: `Pertemuan 1 — Mengenal Mufradat & Menulis Arab (${input.materiPokok})`,
              instruksi: 'Tuliskan kembali mufradat berharakat berikut dengan rapi lalu tuliskan artinya dalam Bahasa Indonesia!',
              daftarSoal: [
                'Salin dan artikan 3 kosakata inti topik ini yang telah dicontohkan guru di papan tulis!',
                'Sebutkan perbedaan bunyi harakat fathah, kasrah, dan dammah pada kata yang kamu tulis!',
                'Pasangkan 3 kata Arab berikut dengan gambar atau makna yang sesuai bersama teman sebangkumu!',
              ],
              catatanJawaban: 'Tuliskan jawaban dari kanan ke kiri secara rapi dengan harakat yang jelas.',
            };
          }
          if (idx === 1) {
            return {
              nomor: 2,
              judulAktivitas: 'Pertemuan 2 — Melengkapi Hiwar & Menyusun Kalimat (Tarkib)',
              instruksi: 'Lengkapi dialog rumpang berikut dan susun kata acak menjadi kalimat Bahasa Arab yang benar!',
              daftarSoal: [
                'Lengkapilah dialog sapaan dan pertanyaan sederhana sesuai contoh hiwar yang dipelajari!',
                'Susunlah kata-kata acak menjadi satu kalimat berita atau kalimat tanya Bahasa Arab yang bermakna!',
                'Bacakan hasil kalimatmu secara berpasangan di depan teman kelompok dengan intonasi tepat!',
              ],
              catatanJawaban: 'Periksa kembali urutan kata dan harakat sebelum dipraktikkan di depan kelas.',
            };
          }
          return {
            nomor: 3,
            judulAktivitas: 'Pertemuan 3 — Proyek Kartu Kosakata & Pemahaman Qira’ah',
            instruksi: 'Bacalah teks pendek yang tersedia lalu buatlah kartu kamus mini bersama kelompokmu!',
            daftarSoal: [
              'Tuliskan 2 informasi penting yang kamu temukan dari teks bacaan (qira’ah) singkat!',
              'Buatlah 1 kartu kalimat Bahasa Arab berharakat lengkap beserta terjemahan dan gambar ilustrasinya!',
              'Tuliskan 1 kalimat sapaan Bahasa Arab yang paling sering akan kamu gunakan di kelas!',
            ],
            catatanJawaban: 'Kumpulkan kartu karya kelompok untuk dipajang di sudut literasi Bahasa Arab kelas.',
          };
        }),
        rubrikPenilaianLkpd:
          'Ketepatan Arti & Struktur Kalimat (40%), Kerapian Tulisan Arab & Kelengkapan Harakat (35%), Keaktifan Dialog & Kejujuran (25%).',
      },
      lampiran9PengayaanRemedial: {
        pengantar: `Program pengayaan dan remedial disiapkan agar seluruh murid ${input.kelas} MI mencapai ketuntasan dalam memahami mufradat, hiwar, qira’ah, dan kitabah sesuai kemampuannya.`,
        programPengayaan: {
          sasaran: 'Murid yang telah mencapai atau melampaui KKTP (nilai ≥ 75–80).',
          tujuan: 'Memperkaya perbendaharaan mufradat dan melatih kelancaran menyusun dialog kreatif Bahasa Arab.',
          kegiatan: [
            `Menghafalkan 5 kosakata tambahan yang masih berhubungan dengan topik "${input.materiPokok}".`,
            'Menulis dialog singkat (4 baris) bersama pasangan dan menampilkannya di depan kelas.',
            'Menjadi tutor sebaya membantu teman yang masih berlatih membaca huruf Arab berharakat.',
            'Membuat kamus saku bergambar bertema madrasah.',
          ],
          pelaksanaan: 'Dilaksanakan melalui penugasan kreatif terstruktur tanpa membebani murid, disertai apresiasi bintang prestasi.',
        },
        programRemedial: {
          sasaran: 'Murid yang belum mencapai Kriteria Ketercapaian Tujuan Pembelajaran (nilai < 75).',
          tujuan: 'Membantu murid menguasai pelafalan mufradat dasar, membaca kata berharakat, dan arti kata kunci.',
          kegiatan: [
            'Pendampingan talqin pelafalan kosakata secara perlahan dalam kelompok kecil (3–5 murid).',
            'Permainan mencocokkan kartu mufradat bergambar dan artinya secara bertahap.',
            'Latihan menebalkan dan menyalin kata Arab berharakat sederhana dari kanan ke kiri.',
            'Pemberian latihan ulang soal dasar dengan kalimat petunjuk yang disederhanakan.',
          ],
          pelaksanaan: 'Dilaksanakan pada jam penguatan khusus hingga murid minimal mampu melafalkan dan mengartikan kosakata inti dengan benar.',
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
      tujuanPembelajaran: [
        `Murid dapat menjelaskan pengertian dan makna pokok materi "${input.materiPokok}" pada mata pelajaran ${input.mapel} dengan tepat.`,
        `Murid dapat membaca, menghafalkan, serta memahami pesan dalil atau konsep utama terkait "${input.materiPokok}".`,
        `Murid dapat mengidentifikasi contoh sikap dan penerapan nyata materi "${input.materiPokok}" di ${input.jenjang} dan di rumah.`,
        `Murid dapat bekerja sama secara aktif dalam diskusi kelompok untuk memecahkan studi kasus kontekstual sesuai materi.`,
        `Murid dapat mempraktikkan pembiasaan nilai keteladanan dari materi "${input.materiPokok}" secara konsisten dalam keseharian.`,
      ],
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
            `Murid menyelesaikan tugas LKPD pertemuan pertama terkait konsep dasar "${input.materiPokok}".`,
          ],
          refleksiInti: [
            'Murid mempresentasikan hasil diskusi kelompok di depan kelas secara percaya diri.',
            'Murid saling memberikan tanggapan santun atas presentasi kelompok lain.',
          ],
          penutup: [
            'Murid bersama guru merangkum poin penting materi pertemuan pertama.',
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
      pengantar: `Asesmen diagnostik dilaksanakan pada awal pertemuan ${input.mapel} (${input.kelas}) untuk memetakan minat belajar, kesiapan emosional, dan pemahaman awal murid mengenai topik "${input.materiPokok}".`,
      instrumenNonKognitif: [
        `Bagaimana perasaanmu mengikuti pelajaran ${input.mapel} hari ini? (Senang / Biasa Saja / Butuh Semangat)`,
        'Cara belajar apa yang paling kamu sukai di kelas? (Mendengarkan kisah, praktik langsung, atau diskusi kelompok)',
        'Apakah kamu terbiasa mengulang bacaan atau pembiasaan ibadah/akhlak di rumah bersama keluarga?',
        'Dengan siapa kamu merasa paling nyaman bekerja sama saat kegiatan kelompok?',
      ],
      instrumenKognitif: [
        `Apa yang kamu pahami secara singkat tentang istilah "${input.materiPokok}"?`,
        'Pernahkah kamu melihat atau mempraktikkan hal yang berkaitan dengan materi ini di rumah atau madrasah?',
        'Menurutmu, mengapa umat Islam perlu mempelajari dan mengamalkan materi ini sejak dini?',
        'Sebutkan satu contoh sikap baik yang sesuai dengan pembelajaran hari ini!',
      ],
      tindakLanjutPemetaan:
        'Murid yang memerlukan pendampingan dasar dibantu melalui bimbingan kelompok kecil dengan media visual/kartu konsep, sedangkan murid yang sudah paham menjadi penggerak kelompok serta mendapat pengayaan.',
    },
    lampiran2PenilaianSikap: {
      pengantar: `Penilaian non-tes dilakukan melalui observasi sikap spiritual dan sosial murid selama mengikuti pelajaran ${input.mapel} mengacu pada Dimensi Profil Lulusan${input.jenjang === 'MI' ? ' dan Profil Pelajar Rahmatan lil Alamin' : ''}.`,
      aspekSikap: [
        {
          aspek: 'Religius & Adab (Ta’addub)',
          indikator: 'Berdoa dengan khusyuk sebelum dan sesudah belajar serta bersikap santun kepada guru dan teman.',
          skor4: 'Selalu berdoa khusyuk dan menunjukkan adab yang sangat santun tanpa diingatkan.',
          skor3: 'Sering berdoa dengan tertib dan bersikap sopan selama belajar.',
          skor2: 'Berdoa dan bersikap tertib apabila sesekali diingatkan oleh guru.',
          skor1: 'Belum menunjukkan kekhusyukan berdoa dan masih memerlukan bimbingan adab.',
        },
        {
          aspek: 'Tanggung Jawab & Kejujuran',
          indikator: `Menyelesaikan tugas ${input.mapel} secara jujur serta mengamalkan pembiasaan materi.`,
          skor4: 'Selalu mengerjakan tugas mandiri/kelompok secara jujur, tuntas, dan tepat waktu.',
          skor3: 'Mengerjakan tugas dengan jujur dan berusaha menyelesaikan seluruh instruksi.',
          skor2: 'Menyelesaikan sebagian tugas dan perlu sesekali diarahkan agar tetap fokus.',
          skor1: 'Belum menuntaskan tugas dan memerlukan pendampingan khusus dalam kemandirian.',
        },
        {
          aspek: 'Kolaborasi & Kepedulian',
          indikator: 'Bekerja sama dalam kelompok diskusi dan menjaga kebersihan serta ketertiban kelas.',
          skor4: 'Aktif membantu teman, adil membagi tugas kelompok, dan menjaga kebersihan kelas.',
          skor3: 'Berpartisipasi baik dalam diskusi dan menjaga kerapian tempat belajar.',
          skor2: 'Mau bekerja sama hanya ketika diminta oleh guru atau anggota kelompok.',
          skor1: 'Enggan terlibat dalam kerja kelompok dan kurang peduli pada kebersihan sekitar.',
        },
      ],
      jurnalObservasiKeterangan: `Guru mencatat kejadian sikap positif maupun perilaku yang perlu pembinaan pada jurnal observasi harian ${input.mapel} sebagai bahan tindak lanjut bersama wali murid.`,
    },
    lampiran3AsesmenFormatif: {
      pengantar: `Asesmen formatif ${input.mapel} (${input.kelas}) mengukur keterampilan praktik, ketepatan penguasaan konsep, dan kualitas unjuk kerja murid pada materi "${input.materiPokok}".`,
      rubrikPraktik: [
        {
          kriteria: 'Ketepatan Pemahaman & Pelafalan Konsep',
          sangatBaik: `Menjelaskan konsep "${input.materiPokok}" dan melafalkan istilah/dalil terkait dengan sangat tepat.`,
          baik: 'Menjelaskan konsep dan melafalkan istilah kunci dengan benar, terdapat 1 kekeliruan ringan.',
          cukup: 'Mampu menjelaskan bagian inti materi dengan bimbingan sesekali dari guru.',
          perluBimbingan: 'Masih kesulitan menjelaskan konsep dasar materi dan perlu pendampingan langsung.',
        },
        {
          kriteria: 'Keterampilan Praktik / Penerapan Materi',
          sangatBaik: 'Mempraktikkan atau mendemonstrasikan tugas materi dengan runtut, percaya diri, dan tepat.',
          baik: 'Mempraktikkan tugas sesuai langkah dengan cukup lancar dan sedikit arahan.',
          cukup: 'Mempraktikkan sebagian langkah secara tepat namun masih ragu-ragu.',
          perluBimbingan: 'Belum mampu mempraktikkan langkah inti tanpa bimbingan langkah demi langkah.',
        },
        {
          kriteria: 'Kualitas Karya / Penyelesaian LKPD Kelompok',
          sangatBaik: 'Hasil kerja sangat lengkap, rapi, kreatif, dan mencerminkan kerja sama yang solid.',
          baik: 'Hasil kerja lengkap dan rapi sesuai arahan tugas.',
          cukup: 'Hasil kerja cukup terbaca namun masih ada bagian uraian yang belum lengkap.',
          perluBimbingan: 'Tugas belum tuntas dan kurang rapi, memerlukan bimbingan penulisan/penyusunan.',
        },
      ],
      panduanPenilaianHarian:
        'Nilai Formatif = (Total Skor Perolehan ÷ 12) × 100. Murid dinyatakan tuntas keterampilan apabila mencapai skor minimal 75 (kategori Baik).',
    },
    lampiran4AsesmenSumatif: {
      pengantar: `Asesmen sumatif dilaksanakan pada akhir lingkup materi "${input.materiPokok}" (${input.mapel} ${input.kelas}) untuk mengukur ketercapaian seluruh Tujuan Pembelajaran.`,
      kisiKisi: [
        {
          no: 1,
          indikator: `Menjelaskan pengertian dan unsur utama pada materi "${input.materiPokok}".`,
          levelKognitif: 'C1 – C2 (Memahami)',
          bentukSoal: 'Pilihan Ganda (No. 1–2)',
        },
        {
          no: 2,
          indikator: `Mengidentifikasi dalil/landasan serta contoh penerapan "${input.materiPokok}" di sekolah dan rumah.`,
          levelKognitif: 'C3 (Menerapkan)',
          bentukSoal: 'Pilihan Ganda (No. 3–5) & Uraian (No. 1)',
        },
        {
          no: 3,
          indikator: `Menganalisis hikmah dan solusi studi kasus terkait materi "${input.materiPokok}".`,
          levelKognitif: 'C4 (Menganalisis)',
          bentukSoal: 'Uraian HOTS (No. 2–3)',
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
        'Skor PG (5 soal × 10 = 50) + Skor Uraian (3 soal × 10 = 30) = Skor Maksimal 80. Nilai Akhir = (Total Skor Perolehan ÷ 80) × 100.',
    },
    lampiran5Refleksi: {
      pengantar: `Lembar refleksi dan umpan balik menjadi sarana guru dan murid ${input.kelas} meninjau pemahaman serta kualitas pembelajaran ${input.mapel}.`,
      refleksiPesertaDidik: [
        `Bagian materi "${input.materiPokok}" manakah yang paling mudah kamu pahami hari ini?`,
        'Keterampilan atau nilai kebaikan apa yang paling berkesan selama diskusi dan praktik di kelas?',
        'Perbuatan baik nyata apa yang akan kamu biasakan mulai hari ini setelah mempelajari materi ini?',
        'Adakah bagian bacaan, istilah, atau konsep yang masih ingin kamu tanyakan kepada guru?',
      ],
      refleksiPendidik: [
        `Apakah seluruh murid terlibat aktif selama proses Memahami, Mengaplikasikan, dan Refleksi pada mapel ${input.mapel}?`,
        'Apakah alokasi waktu setiap langkah pertemuan sudah efektif dan berpihak pada kebutuhan murid?',
        'Murid mana saja yang sudah tuntas KKTP dan siapa yang memerlukan penguatan remedial?',
        'Perbaikan media atau strategi apa yang perlu disiapkan untuk materi selanjutnya?',
      ],
      lembarUmpanBalikTeman: [
        'Teman kelompok saya aktif berdiskusi dan membantu menjelaskan bagian materi yang belum dipahami.',
        'Teman saya berbicara sopan dan menghargai perbedaan pendapat selama kegiatan kelas.',
        'Kami menyelesaikan tugas LKPD dan proyek tepat waktu dengan pembagian peran yang adil.',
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
        `Materi "${input.materiPokok}" dalam mata pelajaran ${input.mapel} (${input.fase} / ${input.kelas} Semester ${semText}) dirancang untuk membekali murid dengan pemahaman konseptual sekaligus penghayatan spiritual yang bermakna. Pada tahap awal, murid diajak mengenali definisi, ruang lingkup, serta landasan dalil yang menjadi pijakan ajaran Islam.`,
        `Dalam implementasi pembelajaran mendalam (Deep Learning), murid tidak sekadar menghafal pengertian secara tekstual, melainkan mengaitkan makna materi "${input.materiPokok}" dengan situasi nyata yang ditemui di madrasah, keluarga, dan lingkungan teman sebaya. Proses tanya jawab, kerja kelompok, dan telaah studi kasus membantu murid menalar secara kritis dan bijaksana.`,
        `Selanjutnya, guru memfasilitasi murid untuk menerjemahkan pemahaman tersebut ke dalam kebiasaan baik sehari-hari. Melalui pembiasaan yang konsisten, nilai-nilai dari materi "${input.materiPokok}" tertanam kuat menjadi bagian dari karakter pelajar yang beriman, berakhlak mulia, mandiri, dan menebarkan kasih sayang bagi sesama.`,
      ],
      tajwidAtauKonsepKunci: subj.kunciList,
      implementasiKehidupan: subj.implementasiList,
    },
    lampiran7MediaDigital: {
      pengantar: `Pemanfaatan media digital mendukung pembelajaran ${input.mapel} secara visual, auditori, dan interaktif agar murid ${input.kelas} lebih cepat memahami dan mengamalkan materi "${input.materiPokok}".`,
      daftarMedia: [
        {
          namaMedia: `Slide & Poster Konsep "${input.materiPokok}"`,
          jenis: 'Media Visual Grafis',
          kegunaanDalamKelas: 'Menyajikan peta konsep, poin kunci, serta ilustrasi penerapan materi ramah anak.',
          tautanAtauSumber: 'Slide Presentasi Guru & Media Interaktif Kelas',
        },
        {
          namaMedia: `Audio / Video Pembelajaran ${input.mapel}`,
          jenis: 'Media Audio / Video',
          kegunaanDalamKelas: 'Menghadirkan contoh pelafalan dalil, kisah teladan, atau demonstrasi praktik.',
          tautanAtauSumber: 'Portal Pembelajaran Resmi Kemenag / Kemendikbudristek',
        },
        {
          namaMedia: 'Al-Qur’an & Referensi Keagamaan Digital Kemenag RI',
          jenis: 'Aplikasi / Web Referensi',
          kegunaanDalamKelas: 'Menampilkan teks ayat, terjemahan resmi, dan rujukan materi sesuai kurikulum.',
          tautanAtauSumber: 'https://quran.kemenag.go.id',
        },
        {
          namaMedia: 'Kuis Interaktif & Kartu Evaluasi Digital',
          jenis: 'Evaluasi Gamifikasi',
          kegunaanDalamKelas: `Menguji pemahaman materi "${input.materiPokok}" secara cepat dan menyenangkan.`,
          tautanAtauSumber: 'Media Pembelajaran Interaktif Terintegrasi Modul',
        },
      ],
      panduanPemanfaatanAman:
        'Guru mendampingi penuh penggunaan perangkat digital di kelas, memastikan materi bebas konten negatif, dan menyeimbangkan aktivitas layar dengan diskusi langsung serta praktik nyata.',
    },
    lampiran8Lkpd: {
      judulLkpd: `Lembar Kerja Peserta Didik (LKPD) ${input.mapel}: ${input.materiPokok}`,
      pengantar: `LKPD ini disusun agar murid ${input.kelas} Semester ${semText} dapat berlatih memahami konsep, menelaah dalil, dan merancang penerapan materi "${input.materiPokok}" secara aktif.`,
      petunjukBelajar: [
        'Awali kegiatan belajar dengan membaca Basmalah dan doa memohon ilmu yang bermanfaat.',
        'Tuliskan nama lengkap, kelas, dan nama kelompokmu pada tempat yang tersedia.',
        'Bacalah setiap instruksi dengan teliti lalu diskusikan bersama anggota kelompok secara santun.',
        'Kerjakan setiap tugas dengan jujur, rapi, dan penuh tanggung jawab.',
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
            ? `Diskusikan bersama kelompokmu poin-poin utama materi "${input.materiPokok}" dan tuliskan jawabannya!`
            : idx === 1
              ? 'Analisis situasi berikut dan tuliskan langkah penerapan terbaik sesuai materi ajar!'
              : 'Tuliskan rangkuman pembelajaran dan komitmen pembiasaan baik selama sepekan!',
        daftarSoal:
          idx === 0
            ? [
                `Jelaskan dengan kalimat sederhana pengertian utama dari "${input.materiPokok}"!`,
                'Tuliskan 2 konsep kunci atau dalil penting yang telah dipelajari hari ini!',
                'Sebutkan 2 contoh perilaku baik yang mencerminkan materi tersebut di sekolah!',
              ]
            : idx === 1
              ? [
                  `Kasus 1: Bagaimana caramu menerapkan nilai "${input.materiPokok}" saat terjadi perbedaan pendapat di kelompok kelas?`,
                  'Kasus 2: Tuliskan 2 kebiasaan harian di rumah yang ingin kamu perbaiki sesuai pelajaran hari ini!',
                  `Proyek Mini: Buatlah 1 slogan/kalimat ajakan kebaikan bertema "${input.materiPokok}"!`,
                ]
              : [
                  `Apa hal terpenting yang kamu pelajari selama membahas "${input.materiPokok}"?`,
                  'Tuliskan 3 langkah pembiasaan nyata di sekolah dan rumah mulai pekan ini!',
                  'Berikan umpan balik positif atas kerja sama anggota kelompokmu!',
                ],
        catatanJawaban: `Tuliskan jawaban secara rapi pada lembar kerja atau buku tugas ${input.mapel}.`,
      })),
      rubrikPenilaianLkpd:
        'Ketepatan Isi & Pemahaman Konsep (40%), Kerapian & Kejelasan Penyajian (30%), Kerja Sama & Sikap Jujur (30%).',
    },
    lampiran9PengayaanRemedial: {
      pengantar: `Program pengayaan dan remedial disusun sebagai layanan berdiferensiasi pada mata pelajaran ${input.mapel} (${input.kelas}) agar seluruh murid mencapai ketuntasan optimal.`,
      programPengayaan: {
        sasaran: 'Murid yang telah mencapai atau melampaui KKTP (nilai ≥ 80).',
        tujuan: `Memperdalam pemahaman, hafalan dalil, dan kepemimpinan teladan terkait materi "${input.materiPokok}".`,
        kegiatan: [
          'Menghafalkan dalil utama beserta terjemahannya dengan bacaan yang tartil dan fasih.',
          `Membuat ringkasan kreatif atau poster mini bertema "${input.materiPokok}".`,
          'Menjadi tutor sebaya membantu teman yang masih berlatih memahami konsep dasar.',
          'Mengisi jurnal pembiasaan kebaikan harian selama satu pekan di rumah.',
        ],
        pelaksanaan:
          'Dilaksanakan melalui penugasan mandiri terstruktur tanpa membebani murid serta diberi apresiasi bintang prestasi.',
      },
      programRemedial: {
        sasaran: 'Murid yang belum mencapai Kriteria Ketercapaian Tujuan Pembelajaran (nilai < 75).',
        tujuan: `Membantu murid menguasai kompetensi inti dan contoh penerapan sederhana materi "${input.materiPokok}".`,
        kegiatan: [
          'Bimbingan kelompok kecil (3–5 murid) dengan penjelasan ulang bertahap menggunakan contoh konkret.',
          'Permainan kartu konsep berpasangan antara istilah inti dan maknanya.',
          'Latihan menjawab soal dasar dengan penyederhanaan kalimat serta pendampingan guru.',
          'Umpan balik positif dan motivasi atas setiap kemajuan belajar murid.',
        ],
        pelaksanaan:
          'Dilaksanakan di luar jam inti atau sesi penguatan khusus hingga murid mencapai ketuntasan minimal kategori Cakap.',
      },
      kolomRekap: ['No', 'Nama Murid', 'Nilai Awal', 'Jenis Layanan (Remedial/Pengayaan)', 'Bentuk Kegiatan', 'Nilai Akhir & Ket.'],
    },
    lampiran10GlosariumPustaka: {
      glosarium: [
        ...subj.glosariumExtra,
        { istilah: 'Capaian Pembelajaran (CP)', penjelasan: 'Kompetensi pembelajaran yang harus dicapai murid pada setiap fase perkembangan dalam Kurikulum Merdeka.' },
        { istilah: 'Tujuan Pembelajaran (TP)', penjelasan: 'Penjabaran kompetensi spesifik yang ingin dicapai murid dalam satu atau beberapa pertemuan.' },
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
