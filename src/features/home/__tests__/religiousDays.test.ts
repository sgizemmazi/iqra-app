import { describe, expect, it } from '@jest/globals';

import { nextReligiousDay, religiousDaysBetween } from '../religiousDays';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

describe('dinî günler', () => {
  // Diyanet "dinî günler" listesinden (2026)
  const list = religiousDaysBetween(new Date(2026, 0, 1), 380);
  const find = (id: string, year: number) => list.find((d) => d.id === id && d.date.getFullYear() === year);

  it.each([
    ['berat', 2026, '2026-02-02'],
    ['ramazan', 2026, '2026-02-19'],
    ['kadir', 2026, '2026-03-16'],
    ['ramazan-arefe', 2026, '2026-03-19'],
    ['uc-aylar', 2026, '2026-12-10'],
    ['regaib', 2026, '2026-12-10'],
  ])('%s %s → %s', (id, year, expected) => {
    const d = find(id as string, year as number);
    expect(d).toBeDefined();
    expect(iso(d!.date)).toBe(expected);
  });

  it('9 Kasım 2026: sıradaki Üç Aylar ve Regaib, 31 gün', () => {
    const next = nextReligiousDay(new Date(2026, 10, 9, 9, 30))!;
    expect(next.names).toEqual(['Üç Ayların Başlangıcı', 'Regaib Kandili']);
    expect(iso(next.date)).toBe('2026-12-10');
    expect(next.daysLeft).toBe(31);
  });

  it('bugün dinî günse 0 gün', () => {
    expect(nextReligiousDay(new Date(2026, 11, 10, 20, 0))!.daysLeft).toBe(0);
  });
});
