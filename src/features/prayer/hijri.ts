/**
 * Hicrî takvim: ay başları astronomik yeni ay (kavuşum) zamanından hesaplanır.
 *
 * Türkiye'nin uyguladığı 2016 İstanbul kriterinde yeni ayın dünyanın herhangi
 * bir yerinde görülebilir olması (≈ kavuşumdan 15-16 saat sonra) esas alınır.
 * Pratikte: kavuşum UTC 08:00'den önceyse ay ertesi gün, değilse iki gün sonra başlar.
 * Diyanet'in yayınladığı tarihlerle test edilmiştir (bkz. __tests__). Sınıra çok yakın
 * kavuşumlarda ±1 gün fark çıkabilir.
 */

const HICRI_AYLAR = [
  'Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir',
  'Recep', 'Şâban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce',
] as const;

const DAY_MS = 86_400_000;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Meeus, Astronomical Algorithms, böl. 49: k. yeni ayın zamanı (JDE). */
function newMoonJde(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3);
  const Mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4);
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4);
  const O = rad(124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3);
  const s = Math.sin;
  jde +=
    -0.4072 * s(Mp) +
    0.17241 * E * s(M) +
    0.01608 * s(2 * Mp) +
    0.01039 * s(2 * F) +
    0.00739 * E * s(Mp - M) -
    0.00514 * E * s(Mp + M) +
    0.00208 * E * E * s(2 * M) -
    0.00111 * s(Mp - 2 * F) -
    0.00057 * s(Mp + 2 * F) +
    0.00056 * E * s(2 * Mp + M) -
    0.00042 * s(3 * Mp) +
    0.00042 * E * s(M + 2 * F) +
    0.00038 * E * s(M - 2 * F) -
    0.00024 * E * s(2 * Mp - M) -
    0.00017 * s(O) -
    0.00007 * s(Mp + 2 * M) +
    0.00004 * s(2 * Mp - 2 * F) +
    0.00004 * s(3 * M) +
    0.00003 * s(Mp + M - 2 * F) +
    0.00003 * s(2 * Mp + 2 * F) -
    0.00003 * s(Mp + M + 2 * F) +
    0.00003 * s(Mp - M + 2 * F) -
    0.00002 * s(Mp - M - 2 * F) -
    0.00002 * s(3 * Mp + M) +
    0.00002 * s(4 * Mp);
  return jde;
}

/** k. yeni ay → UTC zamanı (ms). ΔT (~70 sn) ihmal edilir. */
function newMoonUtc(k: number): number {
  return (newMoonJde(k) - 2440587.5) * DAY_MS;
}

/** k. yeni aydan sonra başlayan Hicrî ayın ilk günü (UTC gece yarısı, ms). */
function monthStartUtc(k: number): number {
  const conj = new Date(newMoonUtc(k));
  const dayStart = Date.UTC(conj.getUTCFullYear(), conj.getUTCMonth(), conj.getUTCDate());
  return dayStart + (conj.getUTCHours() < 8 ? 1 : 2) * DAY_MS;
}

// Dayanak: 1 Rebîülevvel 1448 = 14.08.2026 (Diyanet). k: o ayı başlatan yeni ay.
const ANCHOR_K = Math.round((2026.62 - 2000) * 12.3685);
const ANCHOR_INDEX = 1448 * 12 + 2; // yıl*12 + (ay-1)

export type HijriDate = { day: number; month: number; year: number; monthName: string };

export function toHijri(date: Date): HijriDate {
  // Yerel takvim gününü UTC gün olarak ele al
  const t = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const approxYear = date.getFullYear() + date.getMonth() / 12;
  let k = Math.round((approxYear - 2000) * 12.3685) + 1;
  while (monthStartUtc(k) > t) k -= 1;

  const index = ANCHOR_INDEX + (k - ANCHOR_K);
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  const day = Math.round((t - monthStartUtc(k)) / DAY_MS) + 1;
  return { day, month, year, monthName: HICRI_AYLAR[month - 1]! };
}

/** "28 Cemâziyelevvel 1448" */
export function formatHijri(date: Date): string {
  const h = toHijri(date);
  return `${h.day} ${h.monthName} ${h.year}`;
}
