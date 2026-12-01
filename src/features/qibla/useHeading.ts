import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';

import type { LatLng } from '../prayer/prayerTimes';

export type HeadingState =
  | { status: 'loading' }
  | { status: 'unavailable'; reason: string }
  | {
      status: 'ready';
      /** Gerçek (coğrafi) kuzeye göre derece */
      heading: number;
      /** Pusula kalibrasyonu gerekebilir */
      lowAccuracy: boolean;
      /** Gerçek kuzey yoksa manyetik kuzey kullanılıyor */
      magnetic: boolean;
      /** Kıble hesabı için cihazın GPS konumu (varsa) */
      coords: LatLng | null;
    };

/** Açıları sarmalayarak yumuşatır (359° → 1° geçişinde sıçramaz). */
export function smoothAngle(prev: number | null, next: number, k = 0.25): number {
  if (prev == null) return (next + 360) % 360;
  const d = ((((next - prev) % 360) + 540) % 360) - 180;
  return (prev + d * k + 360) % 360;
}

/**
 * Telefonun üst kenarının baktığı yön.
 * iOS gerçek kuzeyi ancak konum servisi çalışırken verir; bu yüzden konum da izlenir.
 * Bu konum kıble açısını, seçili il yerine cihazın gerçek yerine göre hesaplamak için de kullanılır.
 */
export function useHeading(): HeadingState {
  const [state, setState] = useState<HeadingState>({ status: 'loading' });

  useEffect(() => {
    if (Platform.OS === 'web') {
      setState({ status: 'unavailable', reason: 'Pusula tarayıcıda çalışmaz; telefonda açın.' });
      return;
    }
    let headingSub: Location.LocationSubscription | null = null;
    let posSub: Location.LocationSubscription | null = null;
    let cancelled = false;
    let smooth: number | null = null;
    let coords: LatLng | null = null;

    (async () => {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        if (!cancelled) setState({ status: 'unavailable', reason: 'Kıble yönü için konum izni gerekiyor.' });
        return;
      }
      try {
        posSub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, distanceInterval: 100 }, (p) => {
          coords = { latitude: p.coords.latitude, longitude: p.coords.longitude };
        });
        if (cancelled) posSub.remove();
      } catch {
        // konum alınamazsa seçili il kullanılır
      }
      try {
        headingSub = await Location.watchHeadingAsync((h) => {
          const magnetic = !(h.trueHeading >= 0);
          const raw = magnetic ? h.magHeading : h.trueHeading;
          if (!(raw >= 0)) return;
          smooth = smoothAngle(smooth, raw);
          // expo-location doğruluğu iki platformda da 0-3 arası verir (3 en iyi, ≤20°)
          setState({ status: 'ready', heading: smooth, lowAccuracy: h.accuracy < 2, magnetic, coords });
        });
        if (cancelled) headingSub.remove();
      } catch {
        if (!cancelled) setState({ status: 'unavailable', reason: 'Bu cihazda pusula sensörü bulunamadı.' });
      }
    })();

    return () => {
      cancelled = true;
      headingSub?.remove();
      posSub?.remove();
    };
  }, []);

  return state;
}
