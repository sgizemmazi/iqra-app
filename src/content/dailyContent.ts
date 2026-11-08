/**
 * Ana sayfadaki "Günün hadisi" ve "Günün zikri" içerikleri.
 * Kaynaklar Kütüb-i Sitte numaralandırmasıdır (Diyanet/İSAM baskıları esas).
 * Yeni içerik eklemeden önce kaynak ve mealin editörce kontrol edilmesi gerekir.
 */

export type Hadith = {
  id: string;
  text: string;
  source: string;
};

export const hadiths: Hadith[] = [
  {
    id: 'niyet',
    text: 'Ameller ancak niyetlere göredir. Herkese ancak niyet ettiği şey vardır.',
    source: 'Buhârî, Bed’ü’l-vahy 1 · Müslim, İmâre 155',
  },
  {
    id: 'kuran-ogrenen',
    text: 'Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.',
    source: 'Buhârî, Fezâilü’l-Kur’ân 21',
  },
  {
    id: 'kolaylastirin',
    text: 'Kolaylaştırın, zorlaştırmayın; müjdeleyin, nefret ettirmeyin.',
    source: 'Buhârî, İlim 11 · Müslim, Cihâd 6',
  },
  {
    id: 'musluman',
    text: 'Müslüman, dilinden ve elinden Müslümanların emin olduğu kimsedir.',
    source: 'Buhârî, Îmân 4 · Müslim, Îmân 64',
  },
  {
    id: 'kardes',
    text: 'Sizden biriniz, kendisi için istediğini kardeşi için de istemedikçe (gerçek) iman etmiş olmaz.',
    source: 'Buhârî, Îmân 7 · Müslim, Îmân 71',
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
