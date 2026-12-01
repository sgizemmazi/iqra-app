import { JUZ_COUNT, juzStartRef, globalIndex, PAGE_COUNT, pageOf, pageRange, locate, SURAHS } from '@/features/quran/data';
import { dayKey } from '@/features/home/prayerLog';

/** Ezber sırası: Fâtiha'dan başlayarak veya Amme cüzünden geriye doğru (cüz içinde sayfalar sırayla). */
export type Direction = 'bastan' | 'sondan';

/** Bir günün kaydı: tamamlanan ders sayfaları, tekrar edilen cüz (0: son ezberler), dinletme. */
export type DayEntry = { ders?: number[]; tekrar?: number; dinlet?: boolean };
export type HifzLog = Record<string, DayEntry>;

export type JuzStatus = 'ezber' | 'devam' | 'yok';

const juzFirstPage: number[] = Array.from({ length: JUZ_COUNT }, (_, i) => {
  const r = juzStartRef(i + 1);
  return pageOf(globalIndex(r.surah, r.ayah));
});

/** Cüzün ilk ve son sayfası (dahil). */
export function juzPages(juz: number): [number, number] {
  const start = juzFirstPage[juz - 1]!;
  const end = juz < JUZ_COUNT ? juzFirstPage[juz]! - 1 : PAGE_COUNT;
  return [start, end];
}

export function juzOfPage(page: number): number {
  let j = JUZ_COUNT;
  while (j > 1 && juzFirstPage[j - 1]! > page) j--;
  return j;
}

/** Ezber sırasına göre tüm sayfalar. */
export function pageOrder(direction: Direction): number[] {
  if (direction === 'bastan') return Array.from({ length: PAGE_COUNT }, (_, i) => i + 1);
  const out: number[] = [];
  for (let j = JUZ_COUNT; j >= 1; j--) {
    const [a, b] = juzPages(j);
    for (let p = a; p <= b; p++) out.push(p);
  }
  return out;
}

/** Sıradaki ezberlenmemiş `count` sayfa (günün dersi). */
export function nextLesson(memorized: ReadonlySet<number>, count: number, direction: Direction): number[] {
  const out: number[] = [];
  for (const p of pageOrder(direction)) {
    if (!memorized.has(p)) out.push(p);
    if (out.length >= count) break;
  }
  return out;
}

export function juzStatus(juz: number, memorized: ReadonlySet<number>): JuzStatus {
  const [a, b] = juzPages(juz);
  let n = 0;
  for (let p = a; p <= b; p++) if (memorized.has(p)) n++;
  return n === 0 ? 'yok' : n === b - a + 1 ? 'ezber' : 'devam';
}

export function juzProgress(juz: number, memorized: ReadonlySet<number>): { done: number; total: number } {
  const [a, b] = juzPages(juz);
  let done = 0;
  for (let p = a; p <= b; p++) if (memorized.has(p)) done++;
  return { done, total: b - a + 1 };
}

/** Tamamı ezberlenmiş cüzler, ezber sırasıyla. */
export function completedJuz(memorized: ReadonlySet<number>, direction: Direction): number[] {
  const order = direction === 'bastan' ? Array.from({ length: JUZ_COUNT }, (_, i) => i + 1) : Array.from({ length: JUZ_COUNT }, (_, i) => JUZ_COUNT - i);
  return order.filter((j) => juzStatus(j, memorized) === 'ezber');
}

/** Henüz cüz tamamlanmadıysa tekrar edilecek son ezberler (en fazla 5 sayfa). */
export function recentPages(memorized: ReadonlySet<number>, direction: Direction, max = 5): number[] {
  const done = pageOrder(direction).filter((p) => memorized.has(p));
  return done.slice(-max);
}

export type Review = { juz: number; pages: [number, number] } | { juz: 0; list: number[] } | null;

/**
 * Günün tekrarı (müraacat): tamamlanan cüzler sırayla döner; her tekrar günü bir sonraki cüze geçilir.
 * Bugün tekrar yapıldıysa o gün yapılan cüz sabit kalır.
 */
export function todaysReview(memorized: ReadonlySet<number>, direction: Direction, log: HifzLog, today: Date): Review {
  const key = dayKey(today);
  const doneToday = log[key]?.tekrar;
  if (doneToday !== undefined) {
    return doneToday === 0 ? { juz: 0, list: recentPages(memorized, direction) } : { juz: doneToday, pages: juzPages(doneToday) };
  }
  const completed = completedJuz(memorized, direction);
  if (completed.length === 0) {
    // Bugünkü ders yeni ezberlendi; tekrara yarından itibaren girer
    const fresh = new Set(log[key]?.ders ?? []);
    const list = recentPages(new Set([...memorized].filter((p) => !fresh.has(p))), direction);
    return list.length ? { juz: 0, list } : null;
  }
  const pastReviews = Object.entries(log).filter(([k, v]) => k < key && v.tekrar !== undefined && v.tekrar > 0).length;
  const juz = completed[pastReviews % completed.length]!;
  return { juz, pages: juzPages(juz) };
}

/** Ders yapılan ardışık günler. Bugün henüz ders yapılmadıysa seri bozulmaz. */
export function hifzStreak(log: HifzLog, today: Date): number {
  const did = (d: Date) => (log[dayKey(d)]?.ders?.length ?? 0) > 0;
  let n = 0;
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  while (did(d)) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return did(today) ? n + 1 : n;
}

/** "Sayfa 82 · Nisâ" gibi kısa sayfa etiketi */
export function pageLabel(page: number): string {
  const s = SURAHS[locate(pageRange(page)[0]).surah - 1]!;
  return `Sayfa ${page} · ${s.tr}`;
}

/** "81-82" ya da "81" */
export function pagesText(pages: number[]): string {
  if (pages.length === 0) return '';
  const sorted = [...pages].sort((a, b) => a - b);
  const contiguous = sorted.every((p, i) => i === 0 || p === sorted[i - 1]! + 1);
  return contiguous && sorted.length > 1 ? `${sorted[0]}-${sorted[sorted.length - 1]}` : sorted.join(', ');
}
