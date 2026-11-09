import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';

import { dailyDhikrs, hadiths, names, pickForDay, verses } from '@/content/dailyContent';
import { openPage } from '@/features/quran/navigation';
import { useTheme } from '@/theme/ThemeProvider';

import { FridayCard } from './FridayCard';

const shadow = { shadowColor: '#14200E', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 2 };

/** "Bugün için": (Cuma kartı) · günün ayeti · esmâ + zikir · günün hadisi */
export const DailyCards = memo(function DailyCards({ date, noon }: { date: Date; noon: Date }) {
  const { colors } = useTheme();
  const verse = pickForDay(verses, date);
  const name = pickForDay(names, date);
  const dhikr = pickForDay(dailyDhikrs, date);
  const hadith = pickForDay(hadiths, date);
  const isFriday = date.getDay() === 5;

  return (
    <View className="gap-2.5">
      <Text className="px-1 font-semibold text-[17px] text-text">Bugün için</Text>

      {isFriday && <FridayCard date={date} noon={noon} />}

      <View accessibilityLabel="Günün ayeti" className="gap-2 rounded-card bg-surface p-4" style={shadow}>
        <View className="flex-row items-center justify-between">
          <Text className="font-semibold text-xs tracking-widest text-label">GÜNÜN AYETİ</Text>
          <MoreLink label="Mushafta aç" onPress={() => openPage(verse.page)} color={colors.accent} />
        </View>
        <Text className="text-center font-quran text-[25px] leading-[50px] text-arabic" style={{ writingDirection: 'rtl' }}>
          {verse.arabic}
        </Text>
        <Text className="font-medium text-[15px] leading-6 text-text">“{verse.meaning}”</Text>
        <Text className="font-sans text-xs text-muted">{verse.source}</Text>
      </View>

      <View className="flex-row gap-2.5">
        <View accessible accessibilityLabel={`Esmâ-ül Hüsnâ: ${name.name}. ${name.meaning}`} className="flex-1 gap-1 rounded-card bg-surface p-3.5" style={shadow}>
          <Text className="font-semibold text-[11px] tracking-widest text-label">ESMÂ-ÜL HÜSNÂ</Text>
          <Text className="text-center font-quran text-[30px] leading-[56px] text-arabic">{name.arabic}</Text>
          <Text className="text-center font-semibold text-[15px] text-text">{name.name}</Text>
          <Text className="text-center font-sans text-xs leading-[18px] text-muted">{name.meaning}</Text>
        </View>

        <Pressable
          onPress={() => router.push({ pathname: '/zikir', params: { z: dhikr.id } })}
          accessibilityRole="link"
          accessibilityLabel={`Günün zikri: ${dhikr.name}, hedef ${dhikr.target}. Zikre başla`}
          className="flex-1 gap-1 rounded-card bg-panel p-3.5 active:opacity-90">
          <View className="flex-row items-start justify-between">
            <Text className="font-semibold text-[11px] tracking-widest text-panel-accent">GÜNÜN ZİKRİ</Text>
            <View className="h-11 w-11 items-center justify-center">
              <Svg width={44} height={44} style={{ position: 'absolute' }}>
                <Circle cx={22} cy={22} r={19} fill="none" stroke={colors['panel-muted']} strokeOpacity={0.4} strokeWidth={4} />
              </Svg>
              <Text className="font-bold text-xs text-on-panel">0</Text>
            </View>
          </View>
          <Text className="text-center font-quran text-[23px] leading-[46px] text-on-panel" style={{ writingDirection: 'rtl' }}>
            {dhikr.arabic}
          </Text>
          <Text className="text-center font-semibold text-[15px] text-on-panel" numberOfLines={2}>
            {dhikr.name}
          </Text>
          <Text className="text-center font-sans text-xs text-panel-muted">Hedef {dhikr.target} · zikre başla</Text>
        </Pressable>
      </View>

      <View accessibilityLabel="Günün hadisi" className="gap-1.5 rounded-card bg-surface px-4 py-3.5" style={shadow}>
        <View className="flex-row items-center justify-between">
          <Text className="font-semibold text-xs tracking-widest text-label">GÜNÜN HADİSİ</Text>
          <MoreLink label="Devamı" onPress={() => router.push({ pathname: '/hadisler/[id]', params: { id: hadith.id } })} color={colors.accent} />
        </View>
        <Text className="font-medium text-base leading-6 text-text">“{hadith.text}”</Text>
        <Text className="font-sans text-xs text-muted">{hadith.source}</Text>
      </View>
    </View>
  );
});

function MoreLink({ label, onPress, color }: { label: string; onPress: () => void; color: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8} className="min-h-8 flex-row items-center gap-0.5">
      <Text className="font-semibold text-[13px] text-accent">{label}</Text>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
        <Path d="M9 6l6 6-6 6" />
      </Svg>
    </Pressable>
  );
}
