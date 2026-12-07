import { beforeEach, describe, expect, it } from '@jest/globals';

import { rollover, totalOf, useDhikrStore } from '../store';

const now = new Date(2026, 10, 9, 12);

describe('zikir sayacı', () => {
  beforeEach(() => {
    useDhikrStore.setState({ day: '2026-11-09', tesbih: [0, 0, 0], step: 0, counts: {}, targets: {}, selected: 'tesbihat', history: {} });
  });

  it('tesbihat 33 olunca sonraki adıma geçer, 99 da biter', () => {
    const { tap } = useDhikrStore.getState();
    for (let i = 0; i < 32; i++) expect(tap(now)).toBe('tick');
    expect(tap(now)).toBe('step');
    expect(useDhikrStore.getState().step).toBe(1);
    for (let i = 0; i < 66; i++) tap(now);
    expect(useDhikrStore.getState().tesbih).toEqual([33, 33, 33]);
    expect(tap(now)).toBe('none');
  });

  it('serbest zikir hedefe her ulaşışta tur', () => {
    useDhikrStore.getState().select('havle');
    const { tap } = useDhikrStore.getState();
    for (let i = 0; i < 32; i++) tap(now);
    expect(tap(now)).toBe('goal'); // havle hedefi 33
    expect(useDhikrStore.getState().counts.havle).toBe(33);
  });

  it('gün değişince sıfırlanır, toplam geçmişe yazılır', () => {
    const s = { ...useDhikrStore.getState(), day: '2026-11-08', tesbih: [33, 10, 0] as [number, number, number], counts: { tevhid: 7 } };
    const r = rollover(s, now);
    expect(r.day).toBe('2026-11-09');
    expect(totalOf(r)).toBe(0);
    expect(r.history['2026-11-08']).toBe(50);
  });
});

it('geri al adım geçişini geri döndürür ve sıfırın altına inmez', () => {
  useDhikrStore.setState({ day: '2026-11-09', selected: 'tesbihat', step: 0, tesbih: [32, 0, 0] });
  const { tap, undo, select } = useDhikrStore.getState();
  tap(now);
  undo();
  expect(useDhikrStore.getState()).toMatchObject({ step: 0, tesbih: [32, 0, 0] });
  select('havle');
  useDhikrStore.setState({ counts: { havle: 1 } });
  undo();
  undo();
  expect(useDhikrStore.getState().counts.havle).toBe(0);
});
