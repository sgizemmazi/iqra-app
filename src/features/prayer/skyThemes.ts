import type { PrayerKey } from './prayerTimes';

/**
 * Vakitler ekranının gökyüzü: tek bir safir ailesinde, vakte göre yalnız
 * aydınlık değişir (gece neredeyse siyah, öğle buz mavisi).
 * Renkler, ön plandaki silüet gökyüzünün en koyu tonundan türeyecek şekilde seçildi:
 * uzak tepeler gökyüzüne yakın ve açık, yaklaştıkça koyulaşır (hava perspektifi).
 */
export type SkyTheme = {
  /** Yukarıdan ufka dört renk */
  sky: [string, string, string, string];
  /** Ufuktaki parıltı */
  glow: string;
  far: string; // uzak dağlar
  mid: string; // yakın tepeler
  near: string; // cami ve serviler
  orb: 'sun-low' | 'sun-high' | 'sun-set' | 'moon';
  stars: boolean;
  birds: boolean;
};

export const skyThemes: Record<PrayerKey, SkyTheme> = {
  imsak: {
    sky: ['#070C18', '#0D1830', '#17294C', '#2A4675'],
    glow: '#6E8FC4',
    far: '#24395F', mid: '#162642', near: '#0A1120',
    orb: 'moon', stars: true, birds: false,
  },
  gunes: {
    sky: ['#13294C', '#22416F', '#3C689F', '#7FA6CE'],
    glow: '#C9DCF2',
    far: '#4C76A6', mid: '#2C4C78', near: '#13223A',
    orb: 'sun-low', stars: false, birds: true,
  },
  ogle: {
    sky: ['#1B4C8A', '#2F6DAE', '#64A0D2', '#B6D3EC'],
    glow: '#EAF3FB',
    far: '#7AA9D2', mid: '#3F77AC', near: '#17365C',
    orb: 'sun-high', stars: false, birds: true,
  },
  ikindi: {
    sky: ['#204873', '#36689A', '#6C97BF', '#AFC8DD',],
    glow: '#DCE8F4',
    far: '#7098BE', mid: '#3D6896', near: '#1A3252',
    orb: 'sun-low', stars: false, birds: true,
  },
  aksam: {
    sky: ['#0C1A33', '#16305C', '#2A5085', '#5B7FAC'],
    glow: '#A8C2E0',
    far: '#355A8C', mid: '#1E3A64', near: '#0C1930',
    orb: 'sun-set', stars: false, birds: true,
  },
  yatsi: {
    sky: ['#05080F', '#0A1222', '#101F3B', '#1B3056'],
    glow: '#4C6B9C',
    far: '#1A2E52', mid: '#101E38', near: '#060A13',
    orb: 'moon', stars: true, birds: false,
  },
};

/** Gökyüzü üstündeki yazı kutusu: her vakitte beyaz yazının okunacağı sabit koyuluk. */
export const RING_DISK = 'rgba(6,12,24,0.28)';
