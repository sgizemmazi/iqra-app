import { describe, expect, it } from '@jest/globals';

import { dayKey } from '../../home/prayerLog';
import { PAGE_COUNT, pageRange } from '../../quran/data';
import { completedJuz, hifzStreak, juzOfPage, juzPages, juzStatus, nextLesson, pageOrder, pagesText, todaysReview, type HifzLog } from '../plan';

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe('hafızlık planı', () => {
  it('cüz sayfaları Medine mushafına uyar', () => {
    expect(juzPages(1)).toEqual([1, 21]);
    expect(juzPages(2)).toEqual([22, 41]);
    expect(juzPages(30)).toEqual([582, 604]);
    expect(juzOfPage(22)).toBe(2);
    expect(juzOfPage(604)).toBe(30);
    // cüzler sayfa başında başlar (sayfa paylaşılmaz)
    let total = 0;
    for (let j = 1; j <= 30; j++) {
      const [a, b] = juzPages(j);
      total += b - a + 1;
    }
    expect(total).toBe(PAGE_COUNT);
    expect(pageRange(22)[0]).toBeGreaterThan(0);
  });

  it('sıra: baştan ve sondan', () => {
    expect(pageOrder('bastan').slice(0, 3)).toEqual([1, 2, 3]);
    const s = pageOrder('sondan');
    expect(s.slice(0, 2)).toEqual([582, 583]);
    expect(s[23]).toBe(562);
    expect(s).toHaveLength(PAGE_COUNT);
  });

  it('günün dersi ezberlenmemiş ilk sayfalar', () => {
    expect(nextLesson(new Set([1, 2, 4]), 2, 'bastan')).toEqual([3, 5]);
    expect(nextLesson(new Set(), 1, 'sondan')).toEqual([582]);
  });

  it('cüz durumu ve tamamlanan cüzler', () => {
    const m = new Set([...range(1, 21), 22]);
    expect(juzStatus(1, m)).toBe('ezber');
    expect(juzStatus(2, m)).toBe('devam');
    expect(juzStatus(3, m)).toBe('yok');
    expect(completedJuz(m, 'bastan')).toEqual([1]);
  });

  it('tekrar: cüzler sırayla döner, cüz yoksa son ezberler', () => {
    const today = new Date(2026, 10, 9);
    const m = new Set([...range(1, 41), 42]);
    const log: HifzLog = { [dayKey(new Date(2026, 10, 8))]: { tekrar: 1 } };
    expect(todaysReview(m, 'bastan', log, today)).toEqual({ juz: 2, pages: [22, 41] });
    expect(todaysReview(new Set([1, 2]), 'bastan', {}, today)).toEqual({ juz: 0, list: [1, 2] });
    expect(todaysReview(new Set(), 'bastan', {}, today)).toBeNull();
    expect(todaysReview(new Set([1]), 'bastan', { [dayKey(today)]: { ders: [1] } }, today)).toBeNull();
  });

  it('seri: ders yapılan ardışık günler', () => {
    const today = new Date(2026, 10, 9);
    const d = (o: number) => dayKey(new Date(2026, 10, 9 + o));
    expect(hifzStreak({ [d(-1)]: { ders: [5] }, [d(-2)]: { ders: [4] }, [d(-4)]: { ders: [3] } }, today)).toBe(2);
    expect(hifzStreak({ [d(0)]: { ders: [6] }, [d(-1)]: { ders: [5] } }, today)).toBe(2);
  });

  it('sayfa metni', () => {
    expect(pagesText([82, 81])).toBe('81-82');
    expect(pagesText([5])).toBe('5');
  });
});
