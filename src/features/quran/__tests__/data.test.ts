import { describe, expect, it } from '@jest/globals';

import {
  arabicNumber,
  AYAH_COUNT,
  globalIndex,
  juzOf,
  juzStartRef,
  locate,
  pageOf,
  pageRange,
  quranMeal,
  quranText,
  SURAHS,
  surahsOnPage,
} from '../data';

describe('Kur\'an verisi', () => {
  it('114 sûre, 6236 ayet', () => {
    expect(SURAHS).toHaveLength(114);
    expect(AYAH_COUNT).toBe(6236);
    expect(SURAHS.reduce((t, s) => t + s.ayahs, 0)).toBe(6236);
    expect(quranText()).toHaveLength(6236);
    expect(quranMeal()).toHaveLength(6236);
  });

  it.each([
    [2, 255, 42, 3],
    [18, 1, 293, 15],
    [36, 1, 440, 22],
    [67, 1, 562, 29],
    [78, 1, 582, 30],
    [114, 6, 604, 30],
  ])('%i:%i → sayfa %i, cüz %i', (s, a, page, juz) => {
    const i = globalIndex(s, a);
    expect(locate(i)).toEqual({ surah: s, ayah: a, index: i });
    expect(pageOf(i)).toBe(page);
    expect(juzOf(i)).toBe(juz);
  });

  it('sayfa aralıkları boşluksuz ve kesintisiz', () => {
    let expected = 0;
    for (let p = 1; p <= 604; p++) {
      const [a, b] = pageRange(p);
      expect(a).toBe(expected);
      expect(b).toBeGreaterThan(a);
      expected = b;
    }
    expect(expected).toBe(6236);
  });

  it('cüz başları ve sayfadaki sûreler', () => {
    expect(juzStartRef(2)).toMatchObject({ surah: 2, ayah: 142 });
    expect(surahsOnPage(604).map((s) => s.tr)).toEqual(['İhlâs', 'Felak', 'Nâs']);
    expect(surahsOnPage(1).map((s) => s.n)).toEqual([1]);
  });

  it('Arapça rakamlar', () => {
    expect(arabicNumber(255)).toBe('٢٥٥');
  });

  it('Fâtiha 1. ayet besmele, Bakara 1. ayet elif lâm mîm', () => {
    expect(quranText()[0]).toContain('بِسۡمِ');
    expect(quranText()[globalIndex(2, 1)]).toBe('الٓمٓ');
  });
});

describe('simplifyScript', () => {
  it('Osmanî işaretleri bilgisayar hattına çevirir', () => {
    const { simplifyScript } = require('../data') as typeof import('../data');
    expect(simplifyScript('ٱلۡحَمۡدُ')).toBe('الْحَمْدُ');
    expect(simplifyScript('هُد\u08F0ى')).toBe('هُدًى');
    expect(simplifyScript('إِنَّ')).toBe('اِنَّ');
    expect(simplifyScript('عَلَى\u0670')).toBe('عَل\u0670ى');
    expect(simplifyScript('ٱللَّهِ')).toBe('اللّٰهِ');
  });
  it('lafza-i celâli ayırır', () => {
    const { splitAllah, simplifyScript } = require('../data') as typeof import('../data');
    const parts = splitAllah(simplifyScript('خَتَمَ ٱللَّهُ عَلَىٰ'));
    expect(parts.filter((p) => p.allah).map((p) => p.t)).toEqual(['اللّٰهُ']);
  });
});
