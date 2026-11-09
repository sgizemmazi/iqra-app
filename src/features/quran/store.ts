import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { PAGE_COUNT, type QuranScript } from './data';

const KEY = 'iqra:quran';

export type ReaderMode = 'mushaf' | 'meal';

type Saved = {
  lastPage: number | null;
  /** Hatim için okunan en ileri sayfa */
  furthestPage: number;
  bookmarks: number[];
  fontSize: number;
  mode: ReaderMode;
  script: QuranScript;
};

type State = Saved & {
  loaded: boolean;
  load: () => Promise<void>;
  setPage: (page: number) => void;
  toggleBookmark: (page: number) => void;
  setFontSize: (size: number) => void;
  setMode: (mode: ReaderMode) => void;
  setScript: (script: QuranScript) => void;
};

const DEFAULTS: Saved = { lastPage: null, furthestPage: 0, bookmarks: [], fontSize: 30, mode: 'mushaf', script: 'bilgisayar' };
export const FONT_MIN = 22;
export const FONT_MAX = 44;

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function persist(get: () => State) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const { lastPage, furthestPage, bookmarks, fontSize, mode, script } = get();
    AsyncStorage.setItem(KEY, JSON.stringify({ lastPage, furthestPage, bookmarks, fontSize, mode, script })).catch(() => undefined);
  }, 400);
}

/** Okuma ilerlemesi, yer imleri ve okuyucu ayarları (cihazda saklanır). */
export const useQuranStore = create<State>((set, get) => ({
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
    // eski varsayılan (Amiri 24) → yeni yazı tipine göre büyüt
    if (typeof saved.fontSize === 'number' && saved.fontSize < FONT_MIN) saved.fontSize = DEFAULTS.fontSize;
    if (saved.fontSize === 24) saved.fontSize = DEFAULTS.fontSize;
    set({ ...DEFAULTS, ...saved, loaded: true });
  },
  setPage: (page) => {
    const p = Math.max(1, Math.min(PAGE_COUNT, page));
    set((s) => ({ lastPage: p, furthestPage: Math.max(s.furthestPage, p) }));
    persist(get);
  },
  toggleBookmark: (page) => {
    set((s) => ({
      bookmarks: s.bookmarks.includes(page) ? s.bookmarks.filter((b) => b !== page) : [...s.bookmarks, page].sort((a, b) => a - b),
    }));
    persist(get);
  },
  setFontSize: (size) => {
    set({ fontSize: Math.max(FONT_MIN, Math.min(FONT_MAX, size)) });
    persist(get);
  },
  setMode: (mode) => {
    set({ mode });
    persist(get);
  },
  setScript: (script) => {
    set({ script });
    persist(get);
  },
}));
