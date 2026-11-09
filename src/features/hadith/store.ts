import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const KEY = 'iqra:hadith-saved';

type State = {
  saved: string[];
  loaded: boolean;
  load: () => Promise<void>;
  toggle: (id: string) => void;
};

/** Kaydedilen hadisler (en son kaydedilen başta). */
export const useHadithStore = create<State>((set, get) => ({
  saved: [],
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    const raw = await AsyncStorage.getItem(KEY).catch(() => null);
    let saved: string[] = [];
    try {
      saved = raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      // bozuk kayıt
    }
    set({ saved, loaded: true });
  },
  toggle: (id) => {
    const cur = get().saved;
    const saved = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur];
    set({ saved });
    AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => undefined);
  },
}));
