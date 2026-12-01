import { Text, View } from 'react-native';

import { formatClock } from '../format';
import type { DayState } from '../prayerTimes';
import { ringState } from '../ringState';
import { useNow } from '../useNow';

/**
 * Gökyüzünün ortasındaki geri sayım. Halka yerine yatay çizgi: vaktin
 * başlangıcı ve bitişi uçlarda, ilerleme noktası çizginin üstünde.
 */
export function HeroCountdown({ state, selected, width }: { state: DayState; selected: number; width: number }) {
  const now = useNow(1000);
  const ring = ringState(state, selected, now);
  const lineW = Math.min(300, width - 96);

  return (
    <View className="items-center gap-2 px-6" accessible accessibilityRole="timer" accessibilityLabel={`${ring.top} ${ring.main} ${ring.bottom}`}>
      <Text className="text-center font-medium text-[10.5px] tracking-label text-white/75" numberOfLines={1}>
        {`${ring.top} ${ring.bottom}`.toLocaleUpperCase('tr')}
      </Text>
      <Text
        className="text-center font-light text-white"
        style={{ fontVariant: ['tabular-nums'], fontSize: ring.isCountdown ? 54 : 46, lineHeight: 62, letterSpacing: -1 }}>
        {ring.main}
      </Text>

      {ring.knob ? (
        <View style={{ width: lineW }} className="gap-1.5">
          <View className="h-[2px] w-full rounded-full bg-white/25">
            <View className="h-full rounded-full bg-white" style={{ width: `${Math.max(1, ring.progress * 100)}%` }} />
            <View
              className="absolute -top-[3px] h-2 w-2 rounded-full border border-white/70 bg-white"
              style={{ left: `${Math.max(0, ring.progress * 100)}%`, marginLeft: -4 }}
            />
          </View>
          <View className="flex-row justify-between">
            <Text className="font-sans text-[11px] text-white/70" style={{ fontVariant: ['tabular-nums'] }}>
              {formatClock(state.periodStart)}
            </Text>
            <Text className="font-sans text-[11px] text-white/70" style={{ fontVariant: ['tabular-nums'] }}>
              {formatClock(state.next.time)}
            </Text>
          </View>
        </View>
      ) : (
        <View style={{ width: lineW }} className="h-[2px] rounded-full bg-white/20" />
      )}
    </View>
  );
}
