import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { dayKey } from '@/features/home/prayerLog';
import { PAGE_COUNT } from '@/features/quran/data';

import { juzPages, type Direction, type HifzLog } from './plan';

const KEY = 'iqra:hifz';
const KEEP_DAYS = 400;

type Saved = {
  /** Ezberlenen sayfalar (artan sıralı) */
  memorized: number[];
  /** Günlük yeni ders (sayfa) */
  dailyNew: number;
  direction: Direction;
  log: HifzLog;
};

type State = Saved & {
  loaded: boolean;
  load: () => Promise<void>;
  togglePage: (page: number) => void;
  setJuz: (juz: number, on: boolean) => void;
  /** Günün dersini tamamla / geri al (ders sayfaları ezberlenmiş sayılır). */
  toggleLesson: (day: Date, pages: number[]) => void;
  toggleReview: (day: Date, juz: number) => void;
  toggleListen: (day: Date) => void;
  setDailyNew: (n: number) => void;
  setDirection: (d: Direction) => void;
  reset: () => void;
};

const DEFAULTS: Saved = { memorized: [], dailyNew: 1, direction: 'bastan', log: {} };

function sorted(set: Set<number>): number[] {
  return [...set].filter((p) => p >= 1 && p <= PAGE_COUNT).sort((a, b) => a - b);
}

function trim(log: HifzLog, today: Date): HifzLog {
  const cutoff = dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - KEEP_DAYS));
  const out: HifzLog = {};
  for (const [k, v] of Object.entries(log)) if (k >= cutoff && (v.ders?.length || v.tekrar !== undefined || v.dinlet)) out[k] = v;
  return out;
}

/** Hafızlık ilerlemesi ve günlük plan kayıtları (cihazda saklanır). */
export const useHifzStore = create<State>((set, get) => {
  const save = () => {
    const { memorized, dailyNew, direction, log } = get();
    AsyncStorage.setItem(KEY, JSON.stringify({ memorized, dailyNew, direction, log })).catch(() => undefined);
  };
  const setDay = (day: Date, patch: (e: HifzLog[string]) => HifzLog[string]) => {
    const key = dayKey(day);
    const log = { ...get().log, [key]: patch({ ...(get().log[key] ?? {}) }) };
    set({ log: trim(log, day) });
  };

  return {
    ...DEFAULTS,
    loaded: false,
    load: async () => {
      if (get().loaded) return;
      const raw = await AsyncStorage.getItem(KEY).catch(() => null);
      let saved: Partial<Saved> = {};
      try {
        saved = raw ? (JSON.parse(raw) as Partial<Saved>) : {};
      } catch {
        // bozuk kayıt
      }
      set({ ...DEFAULTS, ...saved, loaded: true });
    },
    togglePage: (page) => {
      const m = new Set(get().memorized);
      if (m.has(page)) m.delete(page);
      else m.add(page);
      set({ memorized: sorted(m) });
      save();
    },
    setJuz: (juz, on) => {
      const m = new Set(get().memorized);
      const [a, b] = juzPages(juz);
      for (let p = a; p <= b; p++) {
        if (on) m.add(p);
        else m.delete(p);
      }
      set({ memorized: sorted(m) });
      save();
    },
    toggleLesson: (day, pages) => {
      const m = new Set(get().memorized);
      const done = get().log[dayKey(day)]?.ders;
      if (done?.length) {
        for (const p of done) m.delete(p);
        setDay(day, (e) => ({ ...e, ders: undefined }));
      } else {
        for (const p of pages) m.add(p);
        setDay(day, (e) => ({ ...e, ders: pages }));
      }
      set({ memorized: sorted(m) });
      save();
    },
    toggleReview: (day, juz) => {
      setDay(day, (e) => ({ ...e, tekrar: e.tekrar === undefined ? juz : undefined }));
      save();
    },
    toggleListen: (day) => {
      setDay(day, (e) => ({ ...e, dinlet: !e.dinlet }));
      save();
    },
    setDailyNew: (n) => {
      set({ dailyNew: Math.max(1, Math.min(5, n)) });
      save();
    },
    setDirection: (direction) => {
      set({ direction });
      save();
    },
    reset: () => {
      set({ ...DEFAULTS });
      save();
    },
  };
});
