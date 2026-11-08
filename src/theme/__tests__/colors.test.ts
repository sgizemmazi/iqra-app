import { describe, expect, it } from '@jest/globals';

import { hexToRgbChannels, palette, tokens } from '../colors';

describe('tema renkleri', () => {
  it('hex rengi Tailwind kanal biçimine çevirir', () => {
    expect(hexToRgbChannels('#4B6B2F')).toBe('75 107 47');
    expect(hexToRgbChannels('#FFFFFF')).toBe('255 255 255');
  });

  it('açık ve koyu temada her token tanımlı ve geçerli hex', () => {
    for (const scheme of ['light', 'dark'] as const) {
      for (const t of tokens) {
        expect(palette[scheme][t]).toMatch(/^#[0-9A-F]{6}$/i);
      }
    }
  });
});
