import { describe, expect, it } from '@jest/globals';

import { dayKey, streak, type PrayerLog } from '../prayerLog';

const ALL = ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'] as const;

describe('namaz serisi', () => {
  const today = new Date(2026, 10, 9, 10, 0);
  const d = (offset: number) => dayKey(new Date(2026, 10, 9 + offset));

  it('gün anahtarı', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('dünden geriye tam günler sayılır, bugün eksikse seri bozulmaz', () => {
    const log: PrayerLog = { [d(-1)]: [...ALL], [d(-2)]: [...ALL], [d(-3)]: ['sabah'], [d(0)]: ['sabah'] };
    expect(streak(log, today)).toBe(2);
  });

  it('bugün de tamamsa eklenir', () => {
    const log: PrayerLog = { [d(-1)]: [...ALL], [d(0)]: [...ALL] };
    expect(streak(log, today)).toBe(2);
  });

  it('dün eksikse seri sıfır', () => {
    const log: PrayerLog = { [d(-2)]: [...ALL], [d(-1)]: ['sabah', 'ogle'] };
    expect(streak(log, today)).toBe(0);
  });

  it('ay sınırını geçer', () => {
    const t = new Date(2026, 11, 1);
    const log: PrayerLog = { '2026-11-30': [...ALL], '2026-11-29': [...ALL] };
    expect(streak(log, t)).toBe(2);
  });
});
