import type { PrayerKey } from './prayerTimes';

/** Vakitler ekranının gökyüzü: seçilen vakte göre değişir (temadan bağımsız). */
export type SkyTheme = {
  /** Yukarıdan aşağı üç renk */
  sky: [string, string, string];
  far: string; // uzak dağlar
  mid: string; // yakın tepeler
  near: string; // cami silüeti
  disk: string; // halkanın iç zemini (yazı okunurluğu için)
  orb: 'sun' | 'sun-high' | 'moon';
  birds: boolean;
};

export const skyThemes: Record<PrayerKey, SkyTheme> = {
  imsak: {
    sky: ['#1B2260', '#3D3A8C', '#7E62A0'],
    far: '#4B3F8F', mid: '#2E2A6E', near: '#17143F',
    disk: 'rgba(10,8,40,0.25)', orb: 'moon', birds: false,
  },
  gunes: {
    sky: ['#44509E', '#8A6DB4', '#D98E80'],
    far: '#8A78C0', mid: '#5E52A0', near: '#2F2A66',
    disk: 'rgba(30,20,70,0.25)', orb: 'sun', birds: true,
  },
  ogle: {
    sky: ['#1E5F96', '#3C8CC4', '#7CB9DB'],
    far: '#5D9CCB', mid: '#2F6FA3', near: '#163C63',
    disk: 'rgba(10,40,80,0.28)', orb: 'sun-high', birds: true,
  },
  ikindi: {
    sky: ['#B5592A', '#D47D3A', '#ECAC5E'],
    far: '#E3934C', mid: '#C2662B', near: '#8A3814',
    disk: 'rgba(80,25,5,0.24)', orb: 'sun', birds: true,
  },
  aksam: {
    sky: ['#5A5CAE', '#8783C6', '#BBA3D2'],
    far: '#A091CC', mid: '#7465B0', near: '#4A3C88',
    disk: 'rgba(35,25,90,0.28)', orb: 'sun', birds: true,
  },
  yatsi: {
    sky: ['#0B1440', '#1C2A78', '#33449E'],
    far: '#2E3F96', mid: '#1C2A6E', near: '#0A1035',
    disk: 'rgba(5,10,40,0.28)', orb: 'moon', birds: false,
  },
};
