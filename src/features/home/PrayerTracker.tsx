import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';

import { formatClock } from '@/features/prayer/format';
import type { PrayerTime } from '@/features/prayer/prayerTimes';
import { useTheme } from '@/theme/ThemeProvider';

import { dayKey, SALAH, streak, usePrayerLog, type Salah } from './prayerLog';

const NAMES: Record<Salah, string> = { sabah: 'Sabah', ogle: 'Öğle', ikindi: 'İkindi', aksam: 'Akşam', yatsi: 'Yatsı' };
/** Günün vakit listesinde her namazın başladığı vakit (güneş atlanır) */
const START_INDEX: Record<Salah, number> = { sabah: 0, ogle: 2, ikindi: 3, aksam: 4, yatsi: 5 };

/** "Bugünkü namazlar": vakti giren namaz kılındı olarak işaretlenir, beş vakit tamamlanan günler seri yapar. */
export function PrayerTracker({ today, now }: { today: PrayerTime[]; now: Date }) {
  const { colors } = useTheme();
  const log = usePrayerLog((s) => s.log);
  const load = usePrayerLog((s) => s.load);
  const toggle = usePrayerLog((s) => s.toggle);

  useEffect(() => {
    load();
  }, [load]);

  const done = new Set(log[dayKey(now)] ?? []);
  const entered = SALAH.filter((s) => today[START_INDEX[s]]!.time.getTime() <= now.getTime());
  const current = entered[entered.length - 1];
  const days = streak(log, now);

  return (
    <View
      accessibilityLabel="Bugünkü namazlar"
      className="gap-3 rounded-card bg-surface px-3.5 pb-3 pt-3.5"
      style={{ shadowColor: '#14200E', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
      <View className="flex-row items-center justify-between px-0.5">
        <View className="flex-row items-baseline gap-2">
          <Text className="font-semibold text-base text-text">Bugünkü namazlar</Text>
          <Text className="font-sans text-[13px] text-muted" style={{ fontVariant: ['tabular-nums'] }}>
            {done.size}/5
          </Text>
        </View>
        {days > 0 && (
          <View className="flex-row items-center gap-1" accessibilityLabel={`${days} gündür beş vakit`}>
            <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={colors.label} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z" />
            </Svg>
            <Text className="font-semibold text-xs text-label">{days} gün seri</Text>
          </View>
        )}
      </View>

      <View className="flex-row">
        {SALAH.map((s) => {
          const isDone = done.has(s);
          const isEntered = entered.includes(s);
          const isCurrent = s === current;
          const time = formatClock(today[START_INDEX[s]]!.time);
          return (
            <View key={s} className="flex-1 items-center gap-1.5">
              <Pressable
                disabled={!isEntered}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => undefined);
                  toggle(now, s);
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isDone, disabled: !isEntered }}
                accessibilityLabel={`${NAMES[s]} namazı`}
                accessibilityHint={isEntered ? undefined : `Vakti ${time}'de girer`}
                hitSlop={4}
                className={`h-[46px] w-[46px] items-center justify-center rounded-full border-2 ${
                  isDone
                    ? 'border-accent bg-accent'
                    : isCurrent
                      ? 'border-dashed border-accent bg-accent-soft'
                      : isEntered
                        ? 'border-border bg-surface'
                        : 'border-divider bg-bg'
                }`}>
                {isDone ? (
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors['on-accent']} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M5 12.5l4.5 4.5L19 7.5" />
                  </Svg>
                ) : (
                  <Text className="font-medium text-[11px] text-muted" style={{ fontVariant: ['tabular-nums'] }}>
                    {time}
                  </Text>
                )}
              </Pressable>
              <Text
                className={`text-xs ${isCurrent ? 'font-semibold text-accent' : isEntered ? 'font-sans text-text' : 'font-sans text-muted'}`}>
                {NAMES[s]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
