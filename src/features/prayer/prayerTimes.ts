import { CalculationMethod, Coordinates, PrayerTimes, Qibla } from 'adhan';

/**
 * Namaz vakitleri cihazda hesaplanır (Diyanet yöntemi: adhan "Turkey").
 * Diyanet'in yayınladığı tablolarla ±1 dakika uyumludur ve internet gerektirmez.
 */

export type PrayerKey = 'imsak' | 'gunes' | 'ogle' | 'ikindi' | 'aksam' | 'yatsi';

export type PrayerTime = {
  key: PrayerKey;
  name: string;
  /** "Birinci vakit" ... */
  ordinal: string;
  time: Date;
};

export type LatLng = { latitude: number; longitude: number };

const META: { key: PrayerKey; name: string; ordinal: string; field: keyof PrayerTimes }[] = [
  { key: 'imsak', name: 'İmsak', ordinal: 'Birinci vakit', field: 'fajr' },
  { key: 'gunes', name: 'Güneş', ordinal: 'İkinci vakit', field: 'sunrise' },
  { key: 'ogle', name: 'Öğle', ordinal: 'Üçüncü vakit', field: 'dhuhr' },
  { key: 'ikindi', name: 'İkindi', ordinal: 'Dördüncü vakit', field: 'asr' },
  { key: 'aksam', name: 'Akşam', ordinal: 'Beşinci vakit', field: 'maghrib' },
  { key: 'yatsi', name: 'Yatsı', ordinal: 'Altıncı vakit', field: 'isha' },
];

export function prayerTimesFor(coords: LatLng, day: Date): PrayerTime[] {
  const date = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const pt = new PrayerTimes(
    new Coordinates(coords.latitude, coords.longitude),
    date,
    CalculationMethod.Turkey(),
  );
  return META.map((m) => ({ key: m.key, name: m.name, ordinal: m.ordinal, time: pt[m.field] as Date }));
}

export function qiblaDirection(coords: LatLng): number {
  return Qibla(new Coordinates(coords.latitude, coords.longitude));
}

export type DayState = {
  today: PrayerTime[];
  /** Bugünün listesinde şu anki vaktin sırası; imsaktan önce -1 (dünkü yatsı) */
  currentIndex: number;
  /** Bugünün listesinde sıradaki vaktin sırası; yatsıdan sonra -1 (yarınki imsak) */
  nextIndex: number;
  /** Şu anki vaktin başlangıcı (dünkü yatsı olabilir) */
  periodStart: Date;
  /** Sıradaki vakit (yarınki imsak olabilir) */
  next: PrayerTime;
};

/** Verilen an için şu anki ve sıradaki vakti bulur. */
export function dayState(coords: LatLng, now: Date): DayState {
  const today = prayerTimesFor(coords, now);
  let currentIndex = -1;
  today.forEach((p, i) => {
    if (p.time.getTime() <= now.getTime()) currentIndex = i;
  });
  const nextIndex = currentIndex + 1 < today.length ? currentIndex + 1 : -1;

  let periodStart: Date;
  if (currentIndex >= 0) {
    periodStart = today[currentIndex]!.time;
  } else {
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    periodStart = prayerTimesFor(coords, yesterday)[5]!.time;
  }

  let next: PrayerTime;
  if (nextIndex >= 0) {
    next = today[nextIndex]!;
  } else {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    next = prayerTimesFor(coords, tomorrow)[0]!;
  }

  return { today, currentIndex, nextIndex, periodStart, next };
}
