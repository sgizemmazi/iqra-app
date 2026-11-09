/**
 * Kur'an verisi (uygulamaya gömülü, internetsiz):
 * - Arapça metin: Mushaf-ı Şerif Osmanî hattı (KFGQPC / quranenc.com, quran-json paketi üzerinden)
 * - Meal: Diyanet İşleri Başkanlığı meali (tanzil.net "tr.diyanet")
 * - Sayfa / cüz: Medine mushafı 604 sayfa düzeni (quran-meta, Hafs)
 * JSON'lar `tools/gen-quran.mjs` ile üretilir; büyük dosyalar ilk kullanımda yüklenir.
 */
import surahsJson from '@/content/quran/surahs.json';
import indexJson from '@/content/quran/index.json';

export type Surah = {
  n: number;
  /** Arapça adı */
  ar: string;
  /** Türkçe adı ("Bakara") */
  tr: string;
  ayahs: number;
  type: 'Mekkî' | 'Medenî';
  /** Başladığı mushaf sayfası */
  page: number;
  juz: number;
};

export const SURAHS = surahsJson as Surah[];
export const PAGE_COUNT = 604;
export const JUZ_COUNT = 30;
const { pageStart, juzStart, total } = indexJson as { pageStart: number[]; juzStart: number[]; total: number };
export const AYAH_COUNT = total;

/** Her sûrenin ilk ayetinin genel sırası */
const surahStart: number[] = [];
{
  let acc = 0;
  for (const s of SURAHS) {
    surahStart.push(acc);
    acc += s.ayahs;
  }
}

let textCache: string[] | null = null;
let mealCache: string[] | null = null;

/** Arapça metin (ilk çağrıda yüklenir) */
export function quranText(): string[] {
  textCache ??= require('../../content/quran/text.json') as string[];
  return textCache;
}

/** Diyanet meali; boş dize = önceki ayetle birlikte çevrilmiş */
export function quranMeal(): string[] {
  mealCache ??= require('../../content/quran/meal.json') as string[];
  return mealCache;
}

export type AyahRef = { surah: number; ayah: number; index: number };

/** Genel sıra (0..6235) → sûre/ayet */
export function locate(index: number): AyahRef {
  let lo = 0;
  let hi = surahStart.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (surahStart[mid]! <= index) lo = mid;
    else hi = mid - 1;
  }
  return { surah: lo + 1, ayah: index - surahStart[lo]! + 1, index };
}

export function globalIndex(surah: number, ayah: number): number {
  return surahStart[surah - 1]! + ayah - 1;
}

/** Sayfadaki ayetlerin genel sıra aralığı [başlangıç, bitiş) */
export function pageRange(page: number): [number, number] {
  const start = pageStart[page - 1]!;
  const end = page < PAGE_COUNT ? pageStart[page]! : AYAH_COUNT;
  return [start, end];
}

export function pageOf(index: number): number {
  let lo = 0;
  let hi = PAGE_COUNT - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (pageStart[mid]! <= index) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

export function juzOf(index: number): number {
  let j = 0;
  while (j + 1 < JUZ_COUNT && juzStart[j + 1]! <= index) j++;
  return j + 1;
}

export function juzStartRef(juz: number): AyahRef {
  return locate(juzStart[juz - 1]!);
}

/** Sayfada geçen sûreler (başlıkta gösterilir) */
export function surahsOnPage(page: number): Surah[] {
  const [a, b] = pageRange(page);
  const first = locate(a).surah;
  const last = locate(b - 1).surah;
  return SURAHS.slice(first - 1, last);
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
/** 255 → "٢٥٥" */
export function arabicNumber(n: number): string {
  return String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]!);
}

export const BISMILLAH = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';

/** Mushaf yazı stili: sade bilgisayar hattı veya Osmanî (Medine) imlâsı. */
export type QuranScript = 'bilgisayar' | 'osmani';

const SIMPLE_MAP: Record<string, string> = {
  '\u06E1': '\u0652', // küçük hâ başı → sükûn
  '\u0671': '\u0627', // elif-i vasl → elif
  '\u08F0': '\u064B', // açık tenvinler → tenvin
  '\u08F1': '\u064C',
  '\u08F2': '\u064D',
};
const SIMPLE_RE = /[\u06E1\u0671\u08F0-\u08F2]|[\u06DF\u06E0\u06E2\u06E8\u06EA\u06EB\u06ED]/g;

/** Osmanî imlâ işaretlerini bilgisayar hattı görünümüne sadeleştirir (harfler ve harekeler korunur). */
export function simplifyScript(text: string): string {
  return text.replace(SIMPLE_RE, (c) => SIMPLE_MAP[c] ?? '');
}
