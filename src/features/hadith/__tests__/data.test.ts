import { describe, expect, it } from '@jest/globals';

import { ALL_HADITHS, byTopic, hadithById, hadithOfDay, KIRK_HADIS, searchHadiths, TOPICS } from '../data';

describe('hadisler', () => {
  it('Kırk Hadis eksiksiz ve Arapçalı', () => {
    expect(KIRK_HADIS).toHaveLength(42);
    expect(KIRK_HADIS.every((h) => (h.arabic?.length ?? 0) > 20 && h.text.length > 20 && h.source)).toBe(true);
    expect(new Set(ALL_HADITHS.map((h) => h.id)).size).toBe(ALL_HADITHS.length);
  });
  it('her hadisin konusu tanımlı', () => {
    for (const h of ALL_HADITHS) {
      expect(h.topics.length).toBeGreaterThan(0);
      for (const t of h.topics) expect(TOPICS as readonly string[]).toContain(t);
    }
    expect(byTopic('Sabır').length).toBeGreaterThan(2);
  });
  it('arama Türkçe karakterden bağımsız', () => {
    expect(searchHadiths('ofkelenme').map((h) => h.id)).toContain('nevevi-16');
    expect(searchHadiths('niyet muslim').length).toBeGreaterThan(0);
    expect(searchHadiths('   ')).toEqual([]);
  });
  it('günün hadisi bulunur', () => {
    expect(hadithById(hadithOfDay(new Date(2026, 10, 9)).id)).toBeDefined();
  });
});
