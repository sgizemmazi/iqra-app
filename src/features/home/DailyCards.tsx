import { Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';

import { dailyDhikrs, hadiths, pickForDay } from '@/content/dailyContent';
import { useTheme } from '@/theme/ThemeProvider';

/** Ana sayfadaki "Bugün için" bölümü: günün hadisi ve günün zikri. */
export function DailyCards({ date }: { date: Date }) {
  const { colors } = useTheme();
  const hadith = pickForDay(hadiths, date);
  const dhikr = pickForDay(dailyDhikrs, date);

  return (
    <View className="gap-2.5 px-4">
      <Text className="px-1 font-semibold text-[17px] text-text">Bugün için</Text>

      <View
        className="gap-1.5 rounded-card bg-surface px-4 py-3.5"
        style={{ shadowColor: '#14200E', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
        <View className="flex-row items-center justify-between">
          <Text className="font-semibold text-xs tracking-widest text-label">GÜNÜN HADİSİ</Text>
          <Link href="/hadis" asChild>
            <Pressable accessibilityRole="link" hitSlop={8} className="min-h-8 flex-row items-center gap-0.5">
              <Text className="font-semibold text-[13px] text-accent">Devamı</Text>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth={2} strokeLinecap="round">
                <Path d="M9 6l6 6-6 6" />
              </Svg>
            </Pressable>
          </Link>
        </View>
        <Text className="font-medium text-base leading-6 text-text">“{hadith.text}”</Text>
        <Text className="font-sans text-xs text-muted">{hadith.source}</Text>
      </View>

      <Link href="/zikir" asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Günün zikri: ${dhikr.name}, hedef ${dhikr.target}. Zikre başla`}
          className="flex-row items-center gap-3.5 rounded-card bg-panel px-4 py-3.5 active:opacity-90">
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="font-semibold text-xs tracking-widest text-panel-accent">GÜNÜN ZİKRİ</Text>
            <Text className="font-quran text-[22px] leading-[44px] text-on-panel" style={{ writingDirection: 'rtl', textAlign: 'left' }}>
              {dhikr.arabic}
            </Text>
            <Text className="font-semibold text-[15px] text-on-panel">{dhikr.name}</Text>
            <Text className="font-sans text-xs text-panel-muted">{dhikr.meaning}</Text>
          </View>
          <View className="h-[72px] w-[72px] items-center justify-center">
            <Svg width={72} height={72} style={{ position: 'absolute' }}>
              <Circle cx={36} cy={36} r={32} fill="none" stroke={colors['panel-muted']} strokeOpacity={0.4} strokeWidth={5} />
            </Svg>
            <Text className="font-bold text-base text-on-panel">0</Text>
            <Text className="font-sans text-[11px] text-panel-muted">/ {dhikr.target}</Text>
          </View>
        </Pressable>
      </Link>
    </View>
  );
}
