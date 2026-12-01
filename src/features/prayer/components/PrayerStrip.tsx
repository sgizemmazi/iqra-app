import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useShadow } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

import { formatClock } from '../format';
import { usePrayerAlerts } from '../notificationPrefs';
import type { PrayerTime } from '../prayerTimes';
import { PrayerGlyph } from './PrayerGlyph';

type Props = {
  prayers: PrayerTime[];
  selected: number;
  currentIndex: number;
  nextIndex: number;
  onSelect: (index: number) => void;
};

/**
 * Günün altı vakti tek şeritte. Kaydırmalı kart yığını yerine tek bakışta
 * okunan bir tablo: seçili sütunun üstünde safir gösterge, altta seçili
 * vaktin durumu ve ezan bildirimi anahtarı.
 */
export const PrayerStrip = memo(function PrayerStrip({ prayers, selected, currentIndex, nextIndex, onSelect }: Props) {
  const { colors } = useTheme();
  const shadow = useShadow();
  const active = prayers[selected]!;
  const off = usePrayerAlerts((s) => !!s.off[active.key]);
  const toggle = usePrayerAlerts((s) => s.toggle);

  const status =
    selected === nextIndex ? 'Sıradaki vakit' : selected === currentIndex ? 'Şu anki vakit' : selected < currentIndex ? 'Geçti' : 'Bugün';

  return (
    <View className="mx-4 overflow-hidden rounded-card border border-hairline bg-surface" style={shadow.raised}>
      <View className="flex-row">
        {prayers.map((p, i) => {
          const on = i === selected;
          return (
            <Pressable
              key={p.key}
              onPress={() => onSelect(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${p.name} ${formatClock(p.time)}`}
              className={`flex-1 items-center gap-0.5 py-2.5 ${on ? 'bg-accent-soft' : ''}`}>
              {on && <View className="absolute inset-x-3 top-0 h-[2px] rounded-b-full bg-accent" />}
              <PrayerGlyph prayer={p.key} ink={on ? colors.accent : colors.muted} size={26} />
              <Text className={`text-[10.5px] ${on ? 'font-medium text-accent' : 'font-sans text-muted'}`} numberOfLines={1}>
                {p.name}
              </Text>
              <Text
                className={`text-[14px] ${on ? 'font-medium text-accent' : 'font-sans text-text'}`}
                style={{ fontVariant: ['tabular-nums'] }}>
                {formatClock(p.time)}
              </Text>
              <View className={`h-1 w-1 rounded-full ${i === currentIndex ? 'bg-platinum' : 'bg-transparent'}`} />
            </Pressable>
          );
        })}
      </View>

      <View className="flex-row items-center justify-between border-t border-hairline py-1.5 pl-4 pr-2">
        <View className="min-w-0 flex-1 flex-row items-baseline gap-2">
          <Text className="font-medium text-[13px] text-text">{active.name}</Text>
          <Text className="font-sans text-[11px] tracking-label text-muted">{status.toLocaleUpperCase('tr')}</Text>
        </View>
        <Pressable
          onPress={() => toggle(active.key)}
          accessibilityRole="switch"
          accessibilityState={{ checked: !off }}
          accessibilityLabel={`${active.name} ezan bildirimi`}
          hitSlop={6}
          className="min-h-9 flex-row items-center gap-1.5 rounded-full px-2.5 active:bg-accent-soft">
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={off ? colors.muted : colors.accent} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
            <Path d="M10 20.5a2 2 0 0 0 4 0" />
            {off && <Path d="M4 4l16 16" />}
          </Svg>
          <Text className={`font-sans text-[11.5px] ${off ? 'text-muted' : 'text-accent'}`}>{off ? 'Kapalı' : 'Ezan açık'}</Text>
        </Pressable>
      </View>
    </View>
  );
});
