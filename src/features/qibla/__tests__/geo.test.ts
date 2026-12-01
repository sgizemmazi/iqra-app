import { describe, expect, it } from '@jest/globals';

import { qiblaDirection } from '../../prayer/prayerTimes';
import { angleDiff, distanceKm, formatThousands, KAABA } from '../geo';

describe('kıble', () => {
  const istanbul = { latitude: 41.0082, longitude: 28.9784 };

  it('İstanbul için kıble açısı ~152°, mesafe ~2.400 km', () => {
    expect(qiblaDirection(istanbul)).toBeGreaterThan(150);
    expect(qiblaDirection(istanbul)).toBeLessThan(153);
    const km = distanceKm(istanbul, KAABA);
    expect(km).toBeGreaterThan(2300);
    expect(km).toBeLessThan(2500);
  });

  it('en kısa açı farkı', () => {
    expect(angleDiff(350, 10)).toBe(20);
    expect(angleDiff(10, 350)).toBe(-20);
    expect(angleDiff(140, 152)).toBe(12);
  });

  it('binlik ayraç', () => {
    expect(formatThousands(2394.6)).toBe('2.395');
    expect(formatThousands(812)).toBe('812');
  });
});
