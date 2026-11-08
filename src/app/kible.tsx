import { useEffect, useRef } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { qiblaDirection } from '@/features/prayer/prayerTimes';
import { usePlace } from '@/features/prayer/useLocation';
import { angleDiff, distanceKm, formatThousands, KAABA } from '@/features/qibla/geo';
import { QiblaCompass } from '@/features/qibla/QiblaCompass';
import { useHeading } from '@/features/qibla/useHeading';
import { useTheme } from '@/theme/ThemeProvider';

const ALIGN_TOLERANCE = 4; // derece

export default function KibleScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const { place } = usePlace();
  const heading = useHeading();

  const qibla = qiblaDirection(place);
  const km = distanceKm(place, KAABA);
  const h = heading.status === 'ready' ? heading.heading : null;
  const diff = h == null ? null : angleDiff(h, qibla);
  const aligned = diff != null && Math.abs(diff) <= ALIGN_TOLERANCE;

  // Kıbleye dönülünce bir kez titret
  const wasAligned = useRef(false);
  useEffect(() => {
    if (aligned && !wasAligned.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    wasAligned.current = aligned;
  }, [aligned]);

  let instruction: string;
  if (heading.status === 'loading') instruction = 'Pusula hazırlanıyor…';
  else if (heading.status === 'unavailable') instruction = heading.reason;
  else if (aligned) instruction = 'Kıble yönündesiniz';
  else instruction = `${Math.round(Math.abs(diff!))}° ${diff! > 0 ? 'sağa' : 'sola'} dönün`;

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-row items-center px-2 pt-1">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="Geri"
          className="h-11 w-11 items-center justify-center">
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M15 6l-6 6 6 6" />
          </Svg>
        </Pressable>
        <View className="flex-1 items-center">
          <Text className="font-semibold text-lg text-text">Kıble</Text>
          <Text className="font-sans text-xs text-muted" numberOfLines={1}>
            {place.label}
          </Text>
        </View>
        <View className="w-11" />
      </View>

      <View className="flex-1 items-center justify-center gap-6 px-4">
        <View className="items-center gap-1">
          <Text
            accessibilityLiveRegion="polite"
            className={`text-center font-semibold text-xl ${aligned ? 'text-accent' : 'text-text'}`}>
            {instruction}
          </Text>
          {heading.status === 'ready' && heading.lowAccuracy && (
            <Text className="text-center font-sans text-sm text-muted">
              Pusula kalibrasyonu gerekebilir: telefonu havada 8 çizer gibi hareket ettirin.
            </Text>
          )}
        </View>

        <QiblaCompass heading={h} qibla={qibla} aligned={aligned} size={Math.min(320, width - 48)} />

        <View className="w-full flex-row rounded-card border border-border bg-surface">
          <Stat label="Kıble açısı" value={`${Math.round(qibla)}°`} />
          <View className="w-px bg-divider" />
          <Stat label="Yönünüz" value={h == null ? '—' : `${Math.round((h + 360) % 360)}°`} />
          <View className="w-px bg-divider" />
          <Stat label="Kâbe’ye" value={`${formatThousands(km)} km`} />
        </View>

        <Text className="px-4 text-center font-sans text-xs text-muted">
          Telefonu düz tutun; metal eşyalardan ve mıknatıslı kılıflardan uzak durun.
        </Text>
      </View>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center gap-0.5 py-3.5">
      <Text className="font-sans text-xs text-muted">{label}</Text>
      <Text className="font-semibold text-base text-text">{value}</Text>
    </View>
  );
}
