import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { SkyBackdrop } from '@/features/prayer/components/SkyBackdrop';
import { dayState, qiblaDirection } from '@/features/prayer/prayerTimes';
import { usePlace } from '@/features/prayer/useLocation';
import { useNow } from '@/features/prayer/useNow';
import { angleDiff, distanceKm, formatThousands, KAABA } from '@/features/qibla/geo';
import { QiblaCompass } from '@/features/qibla/QiblaCompass';
import { useHeading } from '@/features/qibla/useHeading';
import { useTheme } from '@/theme/ThemeProvider';

const ALIGN_TOLERANCE = 4; // derece

export default function KibleScreen() {
  const { scheme, colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { place } = usePlace();
  const heading = useHeading();
  const now = useNow(60_000);

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle(scheme === 'dark' ? 'light' : 'dark');
    }, [scheme]),
  );

  // Arka plan: ana sayfadaki gibi o anki vaktin gökyüzü
  const state = dayState(place, now);
  const skyIndex = state.currentIndex >= 0 ? state.currentIndex : 5;
  const skyValue = useRef(new Animated.Value(skyIndex)).current;
  useEffect(() => {
    Animated.timing(skyValue, { toValue: skyIndex, duration: 700, useNativeDriver: false }).start();
  }, [skyIndex, skyValue]);
  const position = useMemo(() => skyValue.interpolate({ inputRange: [0, 5], outputRange: [0, 5] }), [skyValue]);

  // Kıble açısı cihazın gerçek konumuna göre; konum yoksa seçili il
  const here = heading.status === 'ready' && heading.coords ? heading.coords : place;
  const qibla = qiblaDirection(here);
  const km = distanceKm(here, KAABA);
  const h = heading.status === 'ready' ? heading.heading : null;
  const diff = h == null ? null : angleDiff(h, qibla);
  const aligned = diff != null && Math.abs(diff) <= ALIGN_TOLERANCE;

  // Kıbleye dönülünce bir kez titret
  const wasAligned = useRef(false);
  useEffect(() => {
    if (aligned && !wasAligned.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    wasAligned.current = aligned;
  }, [aligned]);

  let title: string;
  let subtitle: string;
  if (heading.status === 'loading') {
    title = 'Pusula hazırlanıyor';
    subtitle = 'Bir an…';
  } else if (heading.status === 'unavailable') {
    title = 'Pusula kullanılamıyor';
    subtitle = heading.reason;
  } else if (aligned) {
    title = 'Kıble yönündesiniz';
    subtitle = 'Telefonun üst kenarı Kâbe’yi gösteriyor';
  } else {
    title = `${Math.round(Math.abs(diff!))}° ${diff! > 0 ? 'sağa' : 'sola'} dönün`;
    subtitle = 'Kâbe işaretini üstteki oka getirin';
  }

  const compassSize = Math.min(300, width - 72, height * 0.4);
  const skyH = height - insets.bottom - 96;

  return (
    <View className="flex-1 bg-bg">
      {/* gökyüzü alttaki bilgi kartının arkasına kadar iner; cami kartın hemen üstünde görünür */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: skyH }}>
        <SkyBackdrop position={position} width={width} height={skyH} fadeTo={colors.bg} orbs={false} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 20, minHeight: height }}
        showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center px-3">
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Geri"
            className="h-11 w-11 items-center justify-center rounded-full bg-white/20 active:bg-white/30">
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15 6l-6 6 6 6" />
            </Svg>
          </Pressable>
          <View className="flex-1 items-center">
            <Text className="font-semibold text-lg text-white">Kıble</Text>
            <Text className="font-medium text-xs text-white" numberOfLines={1}>
              {heading.status === 'ready' && heading.coords ? 'Bulunduğun konum' : place.label}
            </Text>
          </View>
          <View className="w-11" />
        </View>

        <View className="mt-5 items-center gap-1 px-6">
          <Text accessibilityLiveRegion="polite" className="text-center font-bold text-[26px] text-white">
            {title}
          </Text>
          <Text className="text-center font-medium text-sm text-white/90">{subtitle}</Text>
        </View>

        <View className="mt-3 items-center">
          <QiblaCompass heading={h} qibla={qibla} aligned={aligned} size={compassSize} />
        </View>

        <View className="flex-1" />

        <View
          className="mx-4 mt-6 rounded-[22px] bg-surface"
          style={{ shadowColor: '#14200E', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 6 }}>
          <View className="flex-row">
            <Stat label="Kıble açısı" value={`${Math.round(qibla)}°`} />
            <View className="my-3 w-px bg-divider" />
            <Stat label="Yönünüz" value={h == null ? '—' : `${Math.round((h + 360) % 360)}°`} />
            <View className="my-3 w-px bg-divider" />
            <Stat label="Kâbe’ye" value={`${formatThousands(km)} km`} />
          </View>
          {heading.status === 'ready' && (heading.lowAccuracy || heading.magnetic) ? (
            <Tip
              text={
                heading.lowAccuracy
                  ? 'Pusula kalibrasyonu gerekiyor: telefonu havada 8 çizer gibi birkaç kez hareket ettirin. Mıknatıslı kılıfı çıkarın.'
                  : 'Konum servisi kapalı olduğu için manyetik kuzey kullanılıyor; birkaç derece sapabilir.'
              }
              strong
            />
          ) : (
            <Tip text="Telefonu yere paralel tutun; metal eşyalardan ve mıknatıslı kılıflardan uzak durun." />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center gap-0.5 py-4">
      <Text className="font-sans text-xs text-muted">{label}</Text>
      <Text className="font-semibold text-lg text-text">{value}</Text>
    </View>
  );
}

function Tip({ text, strong }: { text: string; strong?: boolean }) {
  return (
    <View className="border-t border-divider px-4 py-3">
      <Text className={`text-center text-xs leading-5 ${strong ? 'font-medium text-label' : 'font-sans text-muted'}`}>{text}</Text>
    </View>
  );
}
