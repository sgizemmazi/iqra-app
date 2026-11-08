import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import type { PrayerKey } from './prayerTimes';

const KEY = 'iqra:prayer-alerts';

/**
 * Hangi vakitler için ezan bildirimi istendiği.
 * Bildirimlerin zamanlanması bir sonraki adımda (expo-notifications) bu tercihlere bağlanacak.
 */
type State = {
  off: Partial<Record<PrayerKey, boolean>>;
  loaded: boolean;
  load: () => Promise<void>;
  toggle: (key: PrayerKey) => void;
};

export const usePrayerAlerts = create<State>((set, get) => ({
  // Varsayılan: güneş hariç hepsi açık
  off: { gunes: true },
  loaded: false,
  load: async () => {
    const raw = await AsyncStorage.getItem(KEY).catch(() => null);
    if (raw) {
      try {
        set({ off: JSON.parse(raw) as State['off'] });
      } catch {
        // bozuk kayıt: varsayılanla devam
      }
    }
    set({ loaded: true });
  },
  toggle: (key) => {
    const off = { ...get().off, [key]: !get().off[key] };
    set({ off });
    AsyncStorage.setItem(KEY, JSON.stringify(off)).catch(() => undefined);
  },
}));
