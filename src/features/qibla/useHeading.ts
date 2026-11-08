import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';

export type HeadingState =
  | { status: 'loading' }
  | { status: 'unavailable'; reason: string }
  | { status: 'ready'; heading: number; /** Pusula kalibrasyonu gerekebilir */ lowAccuracy: boolean };

/**
 * Telefonun baktığı yön (gerçek kuzeye göre derece).
 * iOS ve Android'de expo-location'ın eğim düzeltmeli pusulası kullanılır.
 */
export function useHeading(): HeadingState {
  const [state, setState] = useState<HeadingState>({ status: 'loading' });

  useEffect(() => {
    if (Platform.OS === 'web') {
      setState({ status: 'unavailable', reason: 'Pusula tarayıcıda çalışmaz; telefonda açın.' });
      return;
    }
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;

    (async () => {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        if (!cancelled) setState({ status: 'unavailable', reason: 'Kıble yönü için konum izni gerekiyor.' });
        return;
      }
      try {
        sub = await Location.watchHeadingAsync((h) => {
          const heading = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
          // Android: accuracy 0-3 (3 en iyi); iOS: derece cinsinden sapma
          const lowAccuracy = Platform.OS === 'android' ? h.accuracy < 2 : h.accuracy < 0 || h.accuracy > 25;
          setState({ status: 'ready', heading, lowAccuracy });
        });
        if (cancelled) sub.remove();
      } catch {
        if (!cancelled) setState({ status: 'unavailable', reason: 'Bu cihazda pusula sensörü bulunamadı.' });
      }
    })();

    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);

  return state;
}
