import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  FlatList,
  Platform,
  Pressable,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';

import { formatClock } from '../format';
import { usePrayerAlerts } from '../notificationPrefs';
import type { PrayerTime } from '../prayerTimes';
import { PrayerGlyph } from './PrayerGlyph';

export const CARD_W = 290;
const GAP = 12;
export const CARD_STEP = CARD_W + GAP;
const STEP = CARD_STEP;

type Props = {
  prayers: PrayerTime[];
  selected: number;
  currentIndex: number;
  nextIndex: number;
  width: number;
  /** Kaydırma konumu (px); gökyüzü bu değere bağlı döner */
  scrollX: Animated.Value;
  onSelect: (index: number) => void;
};

/** Yana kaydırılan vakit kartları. Ortadaki kart seçili vakittir. */
export const PrayerCarousel = memo(function PrayerCarousel({
  prayers,
  selected,
  currentIndex,
  nextIndex,
  width,
  scrollX,
  onSelect,
}: Props) {
  const listRef = useRef<FlatList<PrayerTime>>(null);
  const lastIndex = useRef(selected);
  const side = (width - CARD_W) / 2;
  const offsets = useMemo(() => prayers.map((_, i) => i * STEP), [prayers]);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const passedIndex = useRef(selected);

  /** Bırakıldığında kart her zaman tam ortaya oturur. */
  const settle = useCallback(
    (x: number) => {
      const i = Math.max(0, Math.min(prayers.length - 1, Math.round(x / STEP)));
      if (Math.abs(x - i * STEP) > 0.5) listRef.current?.scrollToOffset({ offset: i * STEP, animated: true });
    },
    [prayers.length],
  );

  // Dışarıdan seçim değişirse (ör. vakit girince) karta kaydır
  useEffect(() => {
    if (lastIndex.current !== selected) {
      lastIndex.current = selected;
      passedIndex.current = selected;
      listRef.current?.scrollToOffset({ offset: selected * STEP, animated: true });
    }
  }, [selected]);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = e.nativeEvent.contentOffset.x;
      const clamped = Math.max(0, Math.min(prayers.length - 1, Math.round(x / STEP)));
      // Kart değişince yalnızca titreşim; ağır durum güncellemesi kaydırma bitince
      if (clamped !== passedIndex.current) {
        passedIndex.current = clamped;
        Haptics.selectionAsync().catch(() => undefined);
      }
      if (settleTimer.current) clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(() => {
        if (Platform.OS === 'web') settle(x);
        if (clamped !== lastIndex.current) {
          lastIndex.current = clamped;
          onSelect(clamped);
        }
      }, 140);
    },
    [onSelect, prayers.length, settle],
  );

  return (
    <Animated.FlatList
      ref={listRef}
      data={prayers}
      keyExtractor={(p) => p.key}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToOffsets={offsets}
      snapToAlignment="start"
      decelerationRate="fast"
      disableIntervalMomentum
      // Yerel kaydırma zaten kartlara oturur; bu yalnızca nadir sapmaları düzeltir
      onMomentumScrollEnd={(e) => settle(e.nativeEvent.contentOffset.x)}
      contentContainerStyle={{ paddingHorizontal: side, paddingTop: 4, paddingBottom: 24 }}
      getItemLayout={(_, index) => ({ length: STEP, offset: STEP * index, index })}
      contentOffset={{ x: selected * STEP, y: 0 }}
      onContentSizeChange={() => listRef.current?.scrollToOffset({ offset: lastIndex.current * STEP, animated: false })}
      // Gökyüzü animasyonu telefonun ana iş parçacığında akar (JS'i beklemez)
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: Platform.OS !== 'web',
        listener: onScroll,
      })}
      scrollEventThrottle={16}
      style={{ flexGrow: 0 }}
      renderItem={({ item, index }) => (
        <PrayerCard
          last={index === prayers.length - 1}
          prayer={item}
          label={index === nextIndex ? 'Sıradaki vakit' : index === currentIndex ? 'Şu anki vakit' : item.ordinal}
          isSelected={index === selected}
          onPress={() => listRef.current?.scrollToOffset({ offset: index * STEP, animated: true })}
        />
      )}
    />
  );
});

function PrayerCard({
  last,
  prayer,
  label,
  isSelected,
  onPress,
}: {
  last: boolean;
  prayer: PrayerTime;
  label: string;
  isSelected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const off = usePrayerAlerts((s) => !!s.off[prayer.key]);
  const toggle = usePrayerAlerts((s) => s.toggle);

  return (
    <View style={{ marginRight: last ? 0 : GAP }}>
    <Pressable
      onPress={isSelected ? undefined : onPress}
      accessibilityRole={isSelected ? undefined : 'button'}
      accessibilityLabel={isSelected ? undefined : `${prayer.name} vaktini göster`}
      style={{
        width: CARD_W,
        height: 132,
        shadowColor: '#14200E',
        shadowOpacity: 0.12,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 10 },
        elevation: 6,
      }}
      className="rounded-[22px] bg-surface px-[18px] pb-3.5 pt-4">
      <View className="flex-row items-start justify-between">
        <PrayerGlyph prayer={prayer.key} ink={colors.text} />
        <Pressable
          onPress={() => toggle(prayer.key)}
          accessibilityRole="switch"
          accessibilityState={{ checked: !off }}
          accessibilityLabel={`${prayer.name} ezan bildirimi`}
          hitSlop={6}
          className={`h-12 w-12 items-center justify-center rounded-[14px] ${off ? 'bg-divider' : 'bg-accent-soft'}`}>
          <BellIcon color={off ? colors.muted : colors.accent} off={off} />
        </Pressable>
      </View>
      <Text className="mt-1.5 font-sans text-[13px] text-muted">{label}</Text>
      <Text className="font-bold text-[26px] text-text" style={{ fontVariant: ['tabular-nums'] }}>
        {prayer.name} {formatClock(prayer.time)}
      </Text>
    </Pressable>
    </View>
  );
}

function BellIcon({ color, off }: { color: string; off: boolean }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <Path d="M10 20.5a2 2 0 0 0 4 0" />
      {off && <Path d="M4 4l16 16" />}
    </Svg>
  );
}
