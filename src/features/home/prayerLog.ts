import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

/** Kılınan namazlar: farz namazlar (güneş vakti namaz değildir). */
export const SALAH = ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi'] as const;
export type Salah = (typeof SALAH)[number];

/** "2026-11-09" (yerel gün) */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export type PrayerLog = Record<string, Salah[]>;

/** Beş vaktin de kılındığı ardışık günler. Bugün henüz bitmediği için seriyi bozmaz. */
export function streak(log: PrayerLog, today: Date): number {
  const full = (d: Date) => (log[dayKey(d)]?.length ?? 0) >= SALAH.length;
  let n = 0;
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  while (full(d)) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return full(today) ? n + 1 : n;
}

const KEY = 'iqra:prayer-log';
/** Kayıt 120 günden eskiyse silinir (seri için yeterli, depo şişmesin). */
const KEEP_DAYS = 120;

type State = {
  log: PrayerLog;
  loaded: boolean;
  load: () => Promise<void>;
  toggle: (day: Date, salah: Salah) => void;
};

export const usePrayerLog = create<State>((set, get) => ({
  log: {},
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    const raw = await AsyncStorage.getItem(KEY).catch(() => null);
    let log: PrayerLog = {};
    if (raw) {
      try {
        log = JSON.parse(raw) as PrayerLog;
      } catch {
        // bozuk kayıt: boş başla
      }
    }
    set({ log, loaded: true });
  },
  toggle: (day, salah) => {
    const key = dayKey(day);
    const current = new Set(get().log[key] ?? []);
    if (current.has(salah)) current.delete(salah);
    else current.add(salah);

    const cutoff = dayKey(new Date(day.getFullYear(), day.getMonth(), day.getDate() - KEEP_DAYS));
    const log: PrayerLog = {};
    for (const [k, v] of Object.entries(get().log)) if (k >= cutoff) log[k] = v;
    log[key] = SALAH.filter((s) => current.has(s));

    set({ log });
    AsyncStorage.setItem(KEY, JSON.stringify(log)).catch(() => undefined);
  },
}));
