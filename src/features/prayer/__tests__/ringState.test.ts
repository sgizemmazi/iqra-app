import { describe, expect, it } from '@jest/globals';

import { dayState, prayerTimesFor } from '../prayerTimes';
import { ringState } from '../ringState';

const IST = { latitude: 41.0082, longitude: 28.9784 };

describe('halka içeriği', () => {
  const day = new Date(2026, 10, 8);
  const today = prayerTimesFor(IST, day);
  const now = new Date(today[3]!.time.getTime() + 30 * 60_000); // ikindiden 30 dk sonra
  const s = dayState(IST, now);

  it('sıradaki vakit seçiliyken geri sayım', () => {
    const r = ringState(s, 4, now);
    expect(r.top).toBe('Akşam vaktine');
    expect(r.isCountdown).toBe(true);
    expect(r.main).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(r.knob).toBe(true);
    expect(r.progress).toBeGreaterThan(0);
    expect(r.progress).toBeLessThan(1);
  });

  it('şu anki vakit seçiliyken ne kadar önce girdiği', () => {
    const r = ringState(s, 3, now);
    expect(r.main).toBe('30 dk');
    expect(r.bottom).toBe('önce girdi');
  });

  it('geçmiş ve sonraki vakitler', () => {
    expect(ringState(s, 0, now).progress).toBe(1);
    const later = ringState(s, 5, now);
    expect(later.progress).toBe(0);
    expect(later.bottom).toBe('Akşam vaktinden sonra');
  });
});
