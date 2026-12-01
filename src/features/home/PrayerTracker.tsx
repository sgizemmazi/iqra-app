import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';

import { Card, SectionHeader } from '@/components/ui';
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
    <View className="gap-3" accessibilityLabel="Bugünkü namazlar">
      <SectionHeader
        title="Bugünkü namazlar"
        right={
          <View className="flex-row items-center gap-3">
            <Text className="font-medium text-[11px] text-text" style={{ fontVariant: ['tabular-nums'] }}>
              {done.size}/5
            </Text>
            {days > 0 && (
              <View className="flex-row items-center gap-1" accessibilityLabel={`${days} gündür beş vakit`}>
                <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z" />
                </Svg>
                <Text className="font-medium text-[11px] text-accent" style={{ fontVariant: ['tabular-nums'] }}>
                  {days}
                </Text>
              </View>
            )}
          </View>
        }
      />

      <Card className="flex-row px-1.5 py-2.5">
        {SALAH.map((s) => {
          const isDone = done.has(s);
          const isEntered = entered.includes(s);
          const isCurrent = s === current;
          const time = formatClock(today[START_INDEX[s]]!.time);
          return (
            <View key={s} className="flex-1 items-center gap-1.5">
              <Text className={`text-[11px] ${isCurrent ? 'font-medium text-accent' : isEntered ? 'font-sans text-text' : 'font-sans text-muted'}`}>
                {NAMES[s]}
              </Text>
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
                className={`h-11 w-full max-w-[52px] items-center justify-center rounded-[10px] border ${
                  isDone
                    ? 'border-accent bg-accent'
                    : isCurrent
                      ? 'border-accent bg-accent-soft'
                      : isEntered
                        ? 'border-border bg-surface'
                        : 'border-hairline bg-bg'
                }`}>
                {isDone ? (
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors['on-accent']} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M5 12.5l4.5 4.5L19 7.5" />
                  </Svg>
                ) : (
                  <Text
                    className={`text-[11px] ${isCurrent ? 'font-medium text-accent' : 'font-sans text-muted'}`}
                    style={{ fontVariant: ['tabular-nums'] }}>
                    {time}
                  </Text>
                )}
              </Pressable>
            </View>
          );
        })}
      </Card>
    </View>
  );
}
