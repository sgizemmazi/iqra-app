import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const KEY = 'iqra:onboarding-done';

type OnboardingState = {
  /** null: henüz okunmadı */
  done: boolean | null;
  load: () => Promise<void>;
  complete: () => Promise<void>;
};

/** Karşılama ekranı yalnızca ilk açılışta gösterilir. */
export const useOnboarding = create<OnboardingState>((set) => ({
  done: null,
  load: async () => {
    const value = await AsyncStorage.getItem(KEY).catch(() => null);
    set({ done: value === '1' });
  },
  complete: async () => {
    set({ done: true });
    await AsyncStorage.setItem(KEY, '1').catch(() => undefined);
  },
}));
