import { describe, expect, it } from '@jest/globals';

import { formatClock } from '../../features/prayer/format';
import { prayerTimesFor } from '../../features/prayer/prayerTimes';
import { CITIES, searchCities } from '../cities';

const min = (t: string) => {
  const [h, m] = t.split(':').map(Number) as [number, number];
  return h * 60 + m;
};

describe('iller', () => {
  it('81 il, plakalar 1-81 eksiksiz', () => {
    expect(CITIES).toHaveLength(81);
    expect(new Set(CITIES.map((c) => c.plate)).size).toBe(81);
    for (const c of CITIES) {
      expect(c.latitude).toBeGreaterThan(35.8);
      expect(c.latitude).toBeLessThan(42.2);
      expect(c.longitude).toBeGreaterThan(25.6);
      expect(c.longitude).toBeLessThan(44.9);
    }
  });

  it('Türkçe karakterden bağımsız arama', () => {
    expect(searchCities('izm')[0]!.name).toBe('İzmir');
    expect(searchCities('sanli')[0]!.name).toBe('Şanlıurfa');
    expect(searchCities('IĞDIR')[0]!.name).toBe('Iğdır');
    expect(searchCities('34')[0]!.name).toBe('İstanbul');
    expect(searchCities('')[0]!.name).toBe('Adana');
  });

  // Diyanet il tablosu (yaklaşık 16.08.2026, gazetevatan.com): koordinatlar vakitleri en fazla 2 dk saptırmalı
  it.each([
    ['İstanbul', '04:32 06:09 13:13 17:02 20:08 21:38'],
    ['İzmir', '04:49 06:20 13:21 17:06 20:11 21:36'],
    ['Iğdır', '03:36 05:10 12:13 16:00 19:06 20:33'],
    ['Yozgat', '04:14 05:47 12:50 16:37 19:43 21:10'],
    ['Isparta', '04:38 06:08 13:07 16:52 19:56 21:20'],
    ['Zonguldak', '04:19 05:57 13:02 16:51 19:58 21:28'],
  ])('%s vakitleri Diyanet ile uyumlu', (name, diyanet) => {
    if (process.env.TZ && process.env.TZ !== 'Europe/Istanbul') return;
    const city = CITIES.find((c) => c.name === name)!;
    const ours = prayerTimesFor(city, new Date(2026, 7, 16)).map((p) => formatClock(p.time));
    diyanet.split(' ').forEach((t, i) => expect(Math.abs(min(ours[i]!) - min(t))).toBeLessThanOrEqual(2));
  });
});
