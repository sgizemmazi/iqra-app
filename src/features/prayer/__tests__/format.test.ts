import { describe, expect, it } from '@jest/globals';

import { formatClock, formatCountdown, formatDuration } from '../format';
import { formatHijri, toHijri } from '../hijri';

describe('Hicrî tarih', () => {
  // Diyanet namazvakitleri.diyanet.gov.tr tablolarından
  const diyanet: [string, string][] = [
    ['2026-01-25', '6 Şâban 1447'],
    ['2026-02-24', '6 Ramazan 1447'],
    ['2026-08-20', '7 Rebîülevvel 1448'],
    ['2026-09-17', '6 Rebîülâhir 1448'],
    ['2027-01-14', '6 Şâban 1448'],
    ['2027-02-13', '6 Ramazan 1448'],
    ['2026-02-02', '14 Şâban 1447'],
    ['2026-02-19', '1 Ramazan 1447'],
    ['2026-03-16', '26 Ramazan 1447'],
    ['2026-03-19', '29 Ramazan 1447'],
    ['2026-12-10', '1 Recep 1448'],
  ];

  it.each(diyanet)('%s → %s', (iso, expected) => {
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
    const date = new Date(y, m - 1, d);
    expect(formatHijri(date)).toBe(expected);
    expect(toHijri(date).year).toBe(Number(expected.split(' ').pop()));
  });
});

describe('saat biçimleri', () => {
  it('saat, geri sayım ve süre', () => {
    expect(formatClock(new Date(2026, 10, 8, 7, 5))).toBe('07:05');
    expect(formatCountdown(35 * 60_000 + 12_000)).toBe('00:35:12');
    expect(formatCountdown(-5)).toBe('00:00:00');
    expect(formatDuration(98 * 60_000)).toBe('1 sa 38 dk');
    expect(formatDuration(12 * 60_000 + 59_000)).toBe('12 dk');
  });
});
