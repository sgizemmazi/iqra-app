import { useCallback, useEffect, useMemo, useRef } from 'react';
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
export function PrayerCarousel({ prayers, selected, currentIndex, nextIndex, width, scrollX, onSelect }: Props) {
  const listRef = useRef<FlatList<PrayerTime>>(null);
  const lastIndex = useRef(selected);
  const side = (width - CARD_W) / 2;
  const offsets = useMemo(() => prayers.map((_, i) => i * STEP), [prayers]);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      listRef.current?.scrollToOffset({ offset: selected * STEP, animated: true });
    }
  }, [selected]);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const i = Math.round(e.nativeEvent.contentOffset.x / STEP);
      const clamped = Math.max(0, Math.min(prayers.length - 1, i));
      if (clamped !== lastIndex.current) {
        lastIndex.current = clamped;
        Haptics.selectionAsync().catch(() => undefined);
        onSelect(clamped);
      }
      // Web'de momentum olayı yok: kaydırma durunca hizala
      if (Platform.OS === 'web') {
        const x = e.nativeEvent.contentOffset.x;
        if (settleTimer.current) clearTimeout(settleTimer.current);
        settleTimer.current = setTimeout(() => settle(x), 140);
      }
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
      onScrollEndDrag={(e) => {
        // Hızsız bırakılırsa momentum başlamaz; hizalamayı biz yaparız
        const v = e.nativeEvent.velocity?.x ?? 0;
        if (Math.abs(v) < 0.05) settle(e.nativeEvent.contentOffset.x);
      }}
      onMomentumScrollEnd={(e) => settle(e.nativeEvent.contentOffset.x)}
      contentContainerStyle={{ paddingHorizontal: side, paddingTop: 22, paddingBottom: 24 }}
      getItemLayout={(_, index) => ({ length: STEP, offset: STEP * index, index })}
      contentOffset={{ x: selected * STEP, y: 0 }}
      onContentSizeChange={() => listRef.current?.scrollToOffset({ offset: lastIndex.current * STEP, animated: false })}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: false,
        listener: onScroll,
      })}
      scrollEventThrottle={16}
      style={{ flexGrow: 0 }}
      renderItem={({ item, index }) => (
        <PrayerCard
          index={index}
          last={index === prayers.length - 1}
          scrollX={scrollX}
          prayer={item}
          label={index === nextIndex ? 'Sıradaki vakit' : index === currentIndex ? 'Şu anki vakit' : item.ordinal}
          isSelected={index === selected}
          onPress={() => listRef.current?.scrollToOffset({ offset: index * STEP, animated: true })}
        />
      )}
    />
  );
}

function PrayerCard({
  index,
  last,
  scrollX,
  prayer,
  label,
  isSelected,
  onPress,
}: {
  index: number;
  last: boolean;
  scrollX: Animated.Value;
  prayer: PrayerTime;
  label: string;
  isSelected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const off = usePrayerAlerts((s) => !!s.off[prayer.key]);
  const toggle = usePrayerAlerts((s) => s.toggle);

  // Ortaya gelen kart yükselir, yandakiler hafifçe küçülüp aşağıda kalır
  const range = [(index - 1) * STEP, index * STEP, (index + 1) * STEP];
  const lift = scrollX.interpolate({ inputRange: range, outputRange: [10, -14, 10], extrapolate: 'clamp' });
  const scale = scrollX.interpolate({ inputRange: range, outputRange: [0.94, 1, 0.94], extrapolate: 'clamp' });

  return (
    <Animated.View style={{ marginRight: last ? 0 : GAP, transform: [{ translateY: lift }, { scale }] }}>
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
    </Animated.View>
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
