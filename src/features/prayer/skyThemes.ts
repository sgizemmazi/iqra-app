import type { PrayerKey } from './prayerTimes';

/**
 * Vakitler ekranının gökyüzü: seçilen vakte göre değişir (açık/koyu temadan bağımsız).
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
    sky: ['#141A4A', '#2B2F72', '#55468E', '#9A6E9E'],
    glow: '#E2A3A8',
    far: '#5A4C8E', mid: '#3A3274', near: '#1C1848',
    orb: 'moon', stars: true, birds: false,
  },
  gunes: {
    sky: ['#3E4C9A', '#7C6CB4', '#D48F9A', '#F4BC8C'],
    glow: '#FFD3A0',
    far: '#9B86C2', mid: '#6A5AA6', near: '#332C6C',
    orb: 'sun-low', stars: false, birds: true,
  },
  ogle: {
    sky: ['#1D5C94', '#3A88C2', '#76B6DC', '#B9DDEE'],
    glow: '#F2FAFF',
    far: '#7DB0D6', mid: '#3F7DB0', near: '#173E66',
    orb: 'sun-high', stars: false, birds: true,
  },
  ikindi: {
    sky: ['#A74E28', '#CC7436', '#E8A156', '#F6CA82'],
    glow: '#FFE2A8',
    far: '#E39A58', mid: '#BE6630', near: '#7C3313',
    orb: 'sun-low', stars: false, birds: true,
  },
  aksam: {
    sky: ['#3F4596', '#7470BC', '#C08FB8', '#F0AE98'],
    glow: '#FFC4A6',
    far: '#A28CC6', mid: '#6E5CA8', near: '#3A2F78',
    orb: 'sun-set', stars: false, birds: true,
  },
  yatsi: {
    sky: ['#070D30', '#121F5E', '#25378A', '#3F4FA0'],
    glow: '#6A78C8',
    far: '#2E3E92', mid: '#1B2866', near: '#090F33',
    orb: 'moon', stars: true, birds: false,
  },
};

/** Halkanın iç zemini: her gökyüzünde beyaz yazının okunacağı sabit koyuluk. */
export const RING_DISK = 'rgba(12,10,40,0.26)';
