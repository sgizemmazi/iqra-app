import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { create } from 'zustand';

import type { LatLng } from './prayerTimes';

export type Place = LatLng & {
  /** "Üsküdar, İstanbul" */
  label: string;
  /** Konum izni verilmediyse varsayılan şehir kullanılır */
  source: 'gps' | 'cache' | 'default';
};

const KEY = 'iqra:last-place';
export const DEFAULT_PLACE: Place = {
  latitude: 41.0082,
  longitude: 28.9784,
  label: 'İstanbul',
  source: 'default',
};

type State = {
  place: Place | null;
  status: 'idle' | 'loading' | 'ready' | 'denied';
  refresh: () => Promise<void>;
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
  status: 'idle',
  refresh: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading' });

    // Önce son bilinen konumu göster, GPS gelene kadar beklemesin
    if (!get().place) {
      const cached = await AsyncStorage.getItem(KEY).catch(() => null);
      if (cached) {
        try {
          set({ place: { ...(JSON.parse(cached) as Place), source: 'cache' } });
        } catch {
          // bozuk önbellek: yok say
        }
      }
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

      let label = get().place?.label ?? 'Konumum';
      try {
        const [addr] = await Location.reverseGeocodeAsync({ latitude, longitude });
        label = labelFrom(addr) ?? label;
      } catch {
        // adres bulunamazsa koordinatla devam
      }

      const place: Place = { latitude, longitude, label, source: 'gps' };
      set({ place, status: 'ready' });
      AsyncStorage.setItem(KEY, JSON.stringify(place)).catch(() => undefined);
    } catch {
      set((s) => ({ place: s.place ?? DEFAULT_PLACE, status: 'ready' }));
    }
  },
}));

/** Konumu ilk kullanımda ister; izin yoksa İstanbul'a düşer. */
export function usePlace() {
  const place = useLocationStore((s) => s.place);
  const status = useLocationStore((s) => s.status);
  const refresh = useLocationStore((s) => s.refresh);

  useEffect(() => {
    if (status === 'idle') refresh();
  }, [status, refresh]);

  return { place: place ?? DEFAULT_PLACE, status, refresh };
}
