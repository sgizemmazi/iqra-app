import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { create } from 'zustand';

import type { City } from '@/content/cities';

import type { LatLng } from './prayerTimes';

export type Place = LatLng & {
  /** "Üsküdar, İstanbul" */
  label: string;
  /** gps: cihaz konumu, manual: listeden seçilen il, cache/default: geçici */
  source: 'gps' | 'manual' | 'cache' | 'default';
};

const PLACE_KEY = 'iqra:last-place';
const MODE_KEY = 'iqra:place-mode';

export const DEFAULT_PLACE: Place = {
  latitude: 41.0082,
  longitude: 28.9784,
  label: 'İstanbul',
  source: 'default',
};

type State = {
  place: Place | null;
  /** auto: GPS ile otomatik; manual: kullanıcının seçtiği il (GPS onu değiştirmez) */
  mode: 'auto' | 'manual' | null;
  status: 'idle' | 'loading' | 'ready' | 'denied';
  refresh: () => Promise<void>;
  chooseCity: (city: City) => Promise<void>;
  useDeviceLocation: () => Promise<void>;
};

function labelFrom(addr: Location.LocationGeocodedAddress | undefined): string | null {
  if (!addr) return null;
  const district = addr.subregion ?? addr.district ?? addr.city;
  const city = addr.region ?? addr.city;
  if (district && city && district !== city) return `${district}, ${city}`;
  return city ?? district ?? null;
}

export const useLocationStore = create<State>((set, get) => ({
  place: null,
  mode: null,
  status: 'idle',

  refresh: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading' });

    // Kayıtlı seçim ve son konum
    if (get().mode === null) {
      const [mode, cached] = await Promise.all([
        AsyncStorage.getItem(MODE_KEY).catch(() => null),
        AsyncStorage.getItem(PLACE_KEY).catch(() => null),
      ]);
      let place: Place | null = null;
      if (cached) {
        try {
          place = JSON.parse(cached) as Place;
        } catch {
          // bozuk önbellek: yok say
        }
      }
      const m = mode === 'manual' && place ? 'manual' : 'auto';
      set({ mode: m, place: place ? { ...place, source: m === 'manual' ? 'manual' : 'cache' } : get().place });
      if (m === 'manual') {
        set({ status: 'ready' });
        return;
      }
    } else if (get().mode === 'manual') {
      set({ status: 'ready' });
      return;
    }

    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        set((s) => ({ place: s.place ?? DEFAULT_PLACE, status: 'denied' }));
        return;
      }
      const pos =
        (await Location.getLastKnownPositionAsync({ maxAge: 30 * 60_000 })) ??
        (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      const { latitude, longitude } = pos.coords;

      let label = 'Konumum';
      try {
        const [addr] = await Location.reverseGeocodeAsync({ latitude, longitude });
        label = labelFrom(addr) ?? label;
      } catch {
        // adres bulunamazsa koordinatla devam
      }

      // Bu arada kullanıcı il seçtiyse GPS sonucunu yazma
      if (get().mode === 'manual') return;
      const place: Place = { latitude, longitude, label, source: 'gps' };
      set({ place, status: 'ready' });
      AsyncStorage.setItem(PLACE_KEY, JSON.stringify(place)).catch(() => undefined);
    } catch {
      set((s) => ({ place: s.place ?? DEFAULT_PLACE, status: 'ready' }));
    }
  },

  chooseCity: async (city) => {
    const place: Place = { latitude: city.latitude, longitude: city.longitude, label: city.name, source: 'manual' };
    set({ place, mode: 'manual', status: 'ready' });
    await Promise.all([
      AsyncStorage.setItem(PLACE_KEY, JSON.stringify(place)),
      AsyncStorage.setItem(MODE_KEY, 'manual'),
    ]).catch(() => undefined);
  },

  useDeviceLocation: async () => {
    set({ mode: 'auto', status: 'idle' });
    await AsyncStorage.setItem(MODE_KEY, 'auto').catch(() => undefined);
    await get().refresh();
  },
}));

/** Konumu ilk kullanımda ister; izin yoksa İstanbul'a düşer. Elle seçilen il varsa onu kullanır. */
export function usePlace() {
  const place = useLocationStore((s) => s.place);
  const status = useLocationStore((s) => s.status);
  const mode = useLocationStore((s) => s.mode);
  const refresh = useLocationStore((s) => s.refresh);

  useEffect(() => {
    if (status === 'idle') refresh();
  }, [status, refresh]);

  return { place: place ?? DEFAULT_PLACE, status, mode, refresh };
}
