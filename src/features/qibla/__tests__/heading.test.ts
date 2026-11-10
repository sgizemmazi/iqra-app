import { describe, expect, it } from '@jest/globals';

import { qiblaDirection } from '../../prayer/prayerTimes';
import { smoothAngle } from '../useHeading';

describe('kıble', () => {
  it('İstanbul ve Ankara kıble açıları', () => {
    expect(qiblaDirection({ latitude: 41.0082, longitude: 28.9784 })).toBeCloseTo(151.6, 0);
    expect(qiblaDirection({ latitude: 39.9334, longitude: 32.8597 })).toBeCloseTo(160.2, 0);
  });
  it('yumuşatma 0/360 sınırında doğru yönde ilerler', () => {
    expect(smoothAngle(null, 370)).toBe(10);
    expect(smoothAngle(355, 5, 0.5)).toBeCloseTo(0, 5);
    expect(smoothAngle(10, 350, 0.5)).toBeCloseTo(0, 5);
  });
});
