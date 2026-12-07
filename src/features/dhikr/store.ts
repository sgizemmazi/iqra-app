import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { dailyDhikrs } from '@/content/dailyContent';
import { dayKey } from '@/features/home/prayerLog';

const KEY = 'iqra:dhikr';
const KEEP_DAYS = 90;

/** Namaz sonrası tesbihat: her biri 33 */
export const TESBIHAT = [
  { name: 'Sübhânallah', arabic: 'سُبْحَانَ ٱللَّٰهِ' },
  { name: 'Elhamdülillah', arabic: 'ٱلْحَمْدُ لِلَّٰهِ' },
  { name: 'Allâhu Ekber', arabic: 'ٱللَّٰهُ أَكْبَرُ' },
] as const;
export const TESBIH_TARGET = 33;
export const TARGETS = [33, 99, 100, 1000] as const;

export type Selection = 'tesbihat' | string;

type Saved = {
  /** Sayaçların ait olduğu gün; gün değişince sıfırlanır, toplam geçmişe yazılır */
  day: string;
  tesbih: [number, number, number];
  step: number;
  counts: Record<string, number>;
  targets: Record<string, number>;
  selected: Selection;
  haptics: boolean;
  /** Günlük toplamlar */
  history: Record<string, number>;
};

type State = Saved & {
  loaded: boolean;
  load: () => Promise<void>;
  select: (s: Selection) => void;
  setStep: (i: number) => void;
  /** Bir çekim; dönen değer titreşim türünü belirler */
  tap: (now: Date) => 'tick' | 'step' | 'goal' | 'none';
  undo: () => void;
  resetSelected: () => void;
  setTarget: (id: string, n: number) => void;
  toggleHaptics: () => void;
};

export function totalOf(s: Pick<Saved, 'tesbih' | 'counts'>): number {
  return s.tesbih[0] + s.tesbih[1] + s.tesbih[2] + Object.values(s.counts).reduce((a, b) => a + b, 0);
}

export function targetOf(targets: Record<string, number>, id: string): number {
  return targets[id] ?? dailyDhikrs.find((d) => d.id === id)?.target ?? 100;
}

const fresh = (day: string): Pick<Saved, 'day' | 'tesbih' | 'step' | 'counts'> => ({ day, tesbih: [0, 0, 0], step: 0, counts: {} });

/** Gün değiştiyse dünün toplamını geçmişe yaz, sayaçları sıfırla. */
export function rollover(s: Saved, now: Date): Saved {
  const today = dayKey(now);
  if (s.day === today) return s;
  const history = { ...s.history };
  const t = totalOf(s);
  if (s.day && t > 0) history[s.day] = t;
  const cutoff = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - KEEP_DAYS));
  for (const k of Object.keys(history)) if (k < cutoff) delete history[k];
  return { ...s, ...fresh(today), history };
}

const DEFAULTS: Saved = { ...fresh(''), targets: {}, selected: 'tesbihat', haptics: true, history: {} };

let timer: ReturnType<typeof setTimeout> | null = null;

export const useDhikrStore = create<State>((set, get) => {
  const saved = (): Saved => {
    const { day, tesbih, step, counts, targets, selected, haptics, history } = get();
    return { day, tesbih, step, counts, targets, selected, haptics, history };
  };
  const persist = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(saved())).catch(() => undefined), 400);
  };

  return {
    ...DEFAULTS,
    loaded: false,
    load: async () => {
      if (get().loaded) return;
      const raw = await AsyncStorage.getItem(KEY).catch(() => null);
      let s: Partial<Saved> = {};
      try {
        s = raw ? (JSON.parse(raw) as Partial<Saved>) : {};
      } catch {
        // bozuk kayıt
      }
      set({ ...rollover({ ...DEFAULTS, ...s }, new Date()), loaded: true });
    },
    select: (selected) => {
      set({ selected });
      persist();
    },
    setStep: (step) => set({ step: Math.max(0, Math.min(2, step)) }),
    tap: (now) => {
      const s = rollover(saved(), now);
      let kind: 'tick' | 'step' | 'goal' | 'none' = 'tick';
      if (s.selected === 'tesbihat') {
        const tesbih = [...s.tesbih] as Saved['tesbih'];
        if (tesbih[s.step]! >= TESBIH_TARGET) return 'none';
        tesbih[s.step]! += 1;
        let step = s.step;
        if (tesbih[step] === TESBIH_TARGET) {
          kind = step === 2 ? 'goal' : 'step';
          if (step < 2) step += 1;
        }
        set({ ...s, tesbih, step });
      } else {
        const c = (s.counts[s.selected] ?? 0) + 1;
        if (c % targetOf(s.targets, s.selected) === 0) kind = 'goal';
        set({ ...s, counts: { ...s.counts, [s.selected]: c } });
      }
      persist();
      return kind;
    },
    undo: () => {
      const { selected, counts, step, tesbih } = get();
      if (selected === 'tesbihat') {
        const index = step > 0 && !tesbih[step] && tesbih[step - 1] === TESBIH_TARGET ? step - 1 : step;
        if (!tesbih[index]) return;
        const next = [...tesbih] as Saved['tesbih'];
        next[index]! -= 1;
        set({ tesbih: next, step: index });
      } else {
        const count = counts[selected] ?? 0;
        if (!count) return;
        set({ counts: { ...counts, [selected]: count - 1 } });
      }
      persist();
    },
    resetSelected: () => {
      const s = get();
      if (s.selected === 'tesbihat') set({ tesbih: [0, 0, 0], step: 0 });
      else set({ counts: { ...s.counts, [s.selected]: 0 } });
      persist();
    },
    setTarget: (id, n) => {
      set({ targets: { ...get().targets, [id]: n } });
      persist();
    },
    toggleHaptics: () => {
      set({ haptics: !get().haptics });
      persist();
    },
  };
});
