/**
 * Ana sayfadaki "Günün hadisi" ve "Günün zikri" içerikleri.
 * Kaynaklar Kütüb-i Sitte numaralandırmasıdır (Diyanet/İSAM baskıları esas).
 * Yeni içerik eklemeden önce kaynak ve mealin editörce kontrol edilmesi gerekir.
 */

export type Hadith = {
  id: string;
  text: string;
  source: string;
  /** Hadisin Arapça metni (yalnızca Hz. Peygamber'in sözü) */
  arabic?: string;
  topics?: string[];
};

export const hadiths: Hadith[] = [
  {
    id: 'niyet',
    text: 'Ameller ancak niyetlere göredir. Herkese ancak niyet ettiği şey vardır.',
    source: 'Buhârî, Bed’ü’l-vahy 1 · Müslim, İmâre 155',
    arabic: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    topics: ['İman', 'İbadet'],
  },
  {
    id: 'kuran-ogrenen',
    text: 'Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.',
    source: 'Buhârî, Fezâilü’l-Kur’ân 21',
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    topics: ['İlim'],
  },
  {
    id: 'kolaylastirin',
    text: 'Kolaylaştırın, zorlaştırmayın; müjdeleyin, nefret ettirmeyin.',
    source: 'Buhârî, İlim 11 · Müslim, Cihâd 6',
    arabic: 'يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا',
    topics: ['Ahlâk', 'İlim'],
  },
  {
    id: 'musluman',
    text: 'Müslüman, dilinden ve elinden Müslümanların emin olduğu kimsedir.',
    source: 'Buhârî, Îmân 4 · Müslim, Îmân 64',
    arabic: 'الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ',
    topics: ['Ahlâk', 'İman'],
  },
  {
    id: 'kardes',
    text: 'Sizden biriniz, kendisi için istediğini kardeşi için de istemedikçe (gerçek) iman etmiş olmaz.',
    source: 'Buhârî, Îmân 7 · Müslim, Îmân 71',
    arabic: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
    topics: ['Ahlâk', 'İman'],
  },
];

export type Dhikr = {
  id: string;
  name: string;
  arabic: string;
  meaning: string;
  target: number;
};

export const dailyDhikrs: Dhikr[] = [
  {
    id: 'hamdihi',
    name: 'Sübhânallahi ve bihamdihî',
    arabic: 'سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ',
    meaning: 'Allah’ı hamd ile tesbih ederim.',
    target: 100,
  },
  {
    id: 'tevhid',
    name: 'Lâ ilâhe illallah',
    arabic: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ',
    meaning: 'Allah’tan başka ilah yoktur.',
    target: 100,
  },
  {
    id: 'istigfar',
    name: 'Estağfirullah',
    arabic: 'أَسْتَغْفِرُ ٱللَّٰهَ',
    meaning: 'Allah’tan bağışlanma dilerim.',
    target: 100,
  },
  {
    id: 'salavat',
    name: 'Salavât',
    arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
    meaning: 'Allah’ım, Muhammed’e salât eyle.',
    target: 100,
  },
  {
    id: 'havle',
    name: 'Lâ havle velâ kuvvete illâ billâh',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ',
    meaning: 'Güç ve kuvvet ancak Allah’tandır.',
    target: 33,
  },
];

/** Yılın gününe göre her gün sıradaki içerik. */
export function pickForDay<T>(items: T[], date: Date): T {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return items[dayOfYear % items.length]!;
}

export type Verse = {
  id: string;
  arabic: string;
  meaning: string;
  source: string;
  /** Mushaf sayfası (Medine/Diyanet baskısı) */
  page: number;
};

/** Günün ayeti. Mealler Diyanet mealine yakın, kısa tutulmuştur. */
export const verses: Verse[] = [
  {
    id: 'insirah-5-6',
    arabic: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ﴿٥﴾ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ﴿٦﴾',
    meaning: 'Şüphesiz güçlükle beraber bir kolaylık vardır. Evet, güçlükle beraber bir kolaylık vardır.',
    source: 'İnşirâh Sûresi, 5-6',
    page: 596,
  },
  {
    id: 'rad-28',
    arabic: 'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ',
    meaning: 'Bilesiniz ki kalpler ancak Allah’ı anmakla huzur bulur.',
    source: 'Ra’d Sûresi, 28',
    page: 252,
  },
  {
    id: 'bakara-152',
    arabic: 'فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ',
    meaning: 'Öyleyse beni anın ki ben de sizi anayım. Bana şükredin, sakın nankörlük etmeyin.',
    source: 'Bakara Sûresi, 152',
    page: 23,
  },
  {
    id: 'bakara-286',
    arabic: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    meaning: 'Allah hiç kimseyi gücünün yetmediği bir şeyle yükümlü kılmaz.',
    source: 'Bakara Sûresi, 286',
    page: 49,
  },
  {
    id: 'talak-3',
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥٓ',
    meaning: 'Kim Allah’a tevekkül ederse, O kendisine yeter.',
    source: 'Talâk Sûresi, 3',
    page: 558,
  },
];

export type Name = { id: string; arabic: string; name: string; meaning: string };

/** Esmâ-ül Hüsnâ (günde bir isim; liste zamanla 99'a tamamlanacak). */
export const names: Name[] = [
  { id: 'rahman', arabic: 'ٱلرَّحْمَٰنُ', name: 'er-Rahmân', meaning: 'Dünyada bütün yaratılmışlara merhamet eden' },
  { id: 'rahim', arabic: 'ٱلرَّحِيمُ', name: 'er-Rahîm', meaning: 'Âhirette müminlere sonsuz merhamet eden' },
  { id: 'melik', arabic: 'ٱلْمَلِكُ', name: 'el-Melik', meaning: 'Mülkün, bütün varlıkların sahibi' },
  { id: 'kuddus', arabic: 'ٱلْقُدُّوسُ', name: 'el-Kuddûs', meaning: 'Her türlü eksiklikten uzak, tertemiz' },
  { id: 'selam', arabic: 'ٱلسَّلَامُ', name: 'es-Selâm', meaning: 'Esenlik veren, kullarını selamete çıkaran' },
  { id: 'gafur', arabic: 'ٱلْغَفُورُ', name: 'el-Gafûr', meaning: 'Günahları çokça bağışlayan' },
  { id: 'vedud', arabic: 'ٱلْوَدُودُ', name: 'el-Vedûd', meaning: 'Kullarını çok seven, sevilmeye layık olan' },
];
