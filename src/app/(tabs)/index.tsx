import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { Link, router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTabBarSpace } from '@/components/FloatingTabBar';
import { ContinueCards } from '@/features/home/ContinueCards';
import { DailyCards } from '@/features/home/DailyCards';
import { PrayerTracker } from '@/features/home/PrayerTracker';
import { UpcomingDayCard } from '@/features/home/UpcomingDayCard';
import { CountdownRing } from '@/features/prayer/components/CountdownRing';
import { CARD_STEP, PrayerCarousel } from '@/features/prayer/components/PrayerCarousel';
import { SkyBackdrop } from '@/features/prayer/components/SkyBackdrop';
import { formatDate } from '@/features/prayer/format';
import { formatHijri } from '@/features/prayer/hijri';
import { usePrayerAlerts } from '@/features/prayer/notificationPrefs';
import { dayState, qiblaDirection, type DayState } from '@/features/prayer/prayerTimes';
import { ringState } from '@/features/prayer/ringState';
import { usePlace } from '@/features/prayer/useLocation';
import { useNow } from '@/features/prayer/useNow';
import { useTheme } from '@/theme/ThemeProvider';

export default function VakitlerScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { scheme, colors } = useTheme();
  // Sayfa yalnızca 15 sn'de bir yenilenir; saniyelik geri sayım sadece halkanın içinde akar
  const now = useNow(15_000);
  const { place, status } = usePlace();
  const loadAlerts = usePrayerAlerts((s) => s.load);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  // Gökyüzünün üstünde açık renk durum çubuğu; sekmeden çıkınca temaya dön
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle(scheme === 'dark' ? 'light' : 'dark');
    }, [scheme]),
  );

  // Vakit hesabını dakikada bir yenile, geri sayım her saniye akar
  const minuteKey = `${place.latitude},${place.longitude},${now.getFullYear()}-${now.getMonth()}-${now.getDate()} ${now.getHours()}:${now.getMinutes()}`;
  const state = useMemo(() => dayState(place, now), [minuteKey]);

  // Varsayılan seçim: sıradaki vakit (yatsıdan sonra: yatsı)
  const defaultIndex = state.nextIndex >= 0 ? state.nextIndex : state.currentIndex;
  const [selected, setSelected] = useState(defaultIndex);
  const [followDefault, setFollowDefault] = useState(true);

  // Kartların kaydırma konumu → gök küresinin dönüşü (0 = İmsak … 5 = Yatsı)
  const scrollX = useRef(new Animated.Value(defaultIndex * CARD_STEP)).current;
  const position = useMemo(
    () => scrollX.interpolate({ inputRange: [0, CARD_STEP], outputRange: [0, 1], extrapolate: 'extend' }),
    [scrollX],
  );

  // Kullanıcı kaydırmadıysa, vakit girince seçimi de ilerlet
  useEffect(() => {
    if (followDefault) setSelected(defaultIndex);
  }, [defaultIndex, followDefault]);

  const onSelect = useCallback(
    (i: number) => {
      setSelected(i);
      setFollowDefault(i === defaultIndex);
    },
    [defaultIndex],
  );

  const heroH = Math.round(Math.min(480, Math.max(400, height * 0.53)));
  const qibla = Math.round(qiblaDirection(place));
  // Halka, altındaki cami silüetine değmeyecek kadar büyür
  const ringSize = Math.round(Math.min(210, Math.max(164, heroH - 240)));

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerStyle={{ paddingBottom: tabBarSpace }} showsVerticalScrollIndicator={false}>
      <View style={{ height: heroH + insets.top }}>
        <SkyBackdrop position={position} around={selected} width={width} height={heroH + insets.top} fadeTo={colors.bg} />

        <View style={{ paddingTop: insets.top + 8 }} className="flex-row items-center justify-between px-4">
          <Pressable
            onPress={() => router.push('/konum')}
            accessibilityRole="button"
            accessibilityLabel={`Konum: ${place.label}. Konum seç`}
            className="h-11 w-11 items-center justify-center">
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
              <Circle cx={12} cy={9.5} r={2.5} />
            </Svg>
          </Pressable>
          <View className="flex-1 items-center gap-0.5">
            <Text className="font-semibold text-lg text-white" numberOfLines={1}>
              {status === 'loading' && place.source === 'default' ? 'Konum alınıyor…' : place.label}
            </Text>
            <Text className="font-medium text-xs text-white" numberOfLines={1}>
              {formatDate(now)} · {formatHijri(now)}
            </Text>
          </View>
          <Link href="/kible" asChild>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Kıble pusulasını aç. Kıble yönü ${qibla} derece`}
              className="h-11 min-w-11 items-center justify-center rounded-[14px] bg-white/20 px-2 active:bg-white/30">
              <Text className="font-medium text-[10px] text-white">Kıble</Text>
              <Text className="font-semibold text-[13px] text-white">{qibla}°</Text>
            </Pressable>
          </Link>
        </View>

        <View className="mt-4 items-center">
          <LiveRing state={state} selected={selected} size={ringSize} />
        </View>
      </View>

      <View style={{ marginTop: -96 }}>
        <PrayerCarousel
          prayers={state.today}
          selected={selected}
          currentIndex={state.currentIndex}
          nextIndex={state.nextIndex}
          width={width}
          scrollX={scrollX}
          onSelect={onSelect}
        />
      </View>

      {status === 'denied' && (
        <Text className="mx-5 -mt-2 mb-3 font-sans text-xs text-muted">
          Konum izni verilmediği için İstanbul vakitleri gösteriliyor. Başka bir il seçmek için sol üstteki konum simgesine dokun.
        </Text>
      )}

      <HomeSections state={state} now={now} />
    </ScrollView>
  );
}

/** Halka kendi saniyelik saatiyle çalışır: sayfanın geri kalanı her saniye yeniden çizilmez. */
const LiveRing = memo(function LiveRing({ state, selected, size }: { state: DayState; selected: number; size: number }) {
  const now = useNow(1000);
  return <CountdownRing ring={ringState(state, selected, now)} size={size} />;
});

/** Alt bölümler: yalnızca vakit durumu ya da gün değişince yeniden çizilir (kaydırırken değil). */
const HomeSections = memo(function HomeSections({ state, now }: { state: DayState; now: Date }) {
  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const day = useMemo(() => new Date(now), [dayKey]);
  return (
    <View className="gap-[22px] px-4 pt-1">
      <PrayerTracker today={state.today} now={now} />
      <ContinueCards />
      <UpcomingDayCard today={day} />
      <DailyCards date={day} noon={state.today[2]!.time} />
    </View>
  );
});
