import { describe, expect, it } from '@jest/globals';

import { formatClock } from '../format';
import { dayState, prayerTimesFor } from '../prayerTimes';

const KAS = { latitude: 36.2018, longitude: 29.6377 };
const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  return h * 60 + m;
};

describe('vakit hesabı (Diyanet yöntemi)', () => {
  // Diyanet, Kaş, 20.08.2026: 04:50 06:16 13:10 16:52 19:54 21:14
  it('Diyanet tablosuyla en fazla 1 dakika fark', () => {
    if (process.env.TZ && process.env.TZ !== 'Europe/Istanbul') return;
    const times = prayerTimesFor(KAS, new Date(2026, 7, 20)).map((p) => formatClock(p.time));
    const diyanet = ['04:50', '06:16', '13:10', '16:52', '19:54', '21:14'];
    times.forEach((t, i) => expect(Math.abs(minutes(t) - minutes(diyanet[i]!))).toBeLessThanOrEqual(1));
  });

  it('şu anki ve sıradaki vakit', () => {
    const today = prayerTimesFor(KAS, new Date(2026, 7, 20));
    const ikindi = today[3]!.time;
    const s = dayState(KAS, new Date(ikindi.getTime() + 60_000));
    expect(s.currentIndex).toBe(3);
    expect(s.nextIndex).toBe(4);
    expect(s.next.key).toBe('aksam');
  });

  it('yatsıdan sonra sıradaki vakit yarının imsakı', () => {
    const today = prayerTimesFor(KAS, new Date(2026, 7, 20));
    const s = dayState(KAS, new Date(today[5]!.time.getTime() + 60_000));
    expect(s.currentIndex).toBe(5);
    expect(s.nextIndex).toBe(-1);
    expect(s.next.key).toBe('imsak');
    expect(s.next.time.getDate()).toBe(21);
  });

  it('imsaktan önce şu anki vakit dünkü yatsı', () => {
    const s = dayState(KAS, new Date(2026, 7, 20, 2, 0));
    expect(s.currentIndex).toBe(-1);
    expect(s.nextIndex).toBe(0);
    expect(s.periodStart.getDate()).toBe(19);
  });
});
