import { memo } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';

import { dailyDhikrs, hadiths, names, pickForDay, verses } from '@/content/dailyContent';
import { Card, CardPressable, Eyebrow, MoreLink, Rule, SectionHeader } from '@/components/ui';
import { openPage } from '@/features/quran/navigation';
import { useTheme } from '@/theme/ThemeProvider';

import { FridayCard } from './FridayCard';

/** "Bugün için": (Cuma kartı) · günün ayeti · esmâ · günün zikri · günün hadisi */
export const DailyCards = memo(function DailyCards({ date, noon }: { date: Date; noon: Date }) {
  const { colors } = useTheme();
  const verse = pickForDay(verses, date);
  const name = pickForDay(names, date);
  const dhikr = pickForDay(dailyDhikrs, date);
  const hadith = pickForDay(hadiths, date);
  const isFriday = date.getDay() === 5;

  return (
    <View className="gap-3">
      <SectionHeader title="Bugün için" />

      {isFriday && <FridayCard date={date} noon={noon} />}

      <Card accessibilityLabel="Günün ayeti" className="gap-3 p-4">
        <View className="flex-row items-center justify-between">
          <Eyebrow>GÜNÜN AYETİ</Eyebrow>
          <MoreLink label="Mushafta aç" onPress={() => openPage(verse.page)} />
        </View>
        <Text className="text-right font-quran text-[24px] leading-[48px] text-arabic" style={{ writingDirection: 'rtl' }}>
          {verse.arabic}
        </Text>
        <Rule />
        <Text className="font-sans text-[14.5px] leading-[24px] text-text">{verse.meaning}</Text>
        <Text className="font-sans text-[11px] tracking-label text-muted">{verse.source.toLocaleUpperCase('tr')}</Text>
      </Card>

      <Card accessible accessibilityLabel={`Esmâ-ül Hüsnâ: ${name.name}. ${name.meaning}`} className="flex-row items-center gap-4 p-4">
        <Text className="font-quran text-[34px] leading-[58px] text-arabic">{name.arabic}</Text>
        <View className="min-w-0 flex-1 gap-0.5">
          <Eyebrow>ESMÂ-ÜL HÜSNÂ</Eyebrow>
          <Text className="font-medium text-[15px] text-text">{name.name}</Text>
          <Text className="font-sans text-[11.5px] leading-[17px] text-muted">{name.meaning}</Text>
        </View>
      </Card>

      <CardPressable
        tone="panel"
        onPress={() => router.push({ pathname: '/zikir', params: { z: dhikr.id } })}
        accessibilityRole="link"
        accessibilityLabel={`Günün zikri: ${dhikr.name}, hedef ${dhikr.target}. Zikre başla`}
        className="flex-row items-center gap-4 p-4">
        <View className="h-11 w-11 items-center justify-center">
          <Svg width={44} height={44} style={{ position: 'absolute' }}>
            <Circle cx={22} cy={22} r={20} fill="none" stroke={colors['panel-accent']} strokeOpacity={0.4} strokeWidth={1.5} />
          </Svg>
          <Text className="font-light text-[15px] text-on-panel" style={{ fontVariant: ['tabular-nums'] }}>
            0
          </Text>
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Eyebrow onPanel>GÜNÜN ZİKRİ</Eyebrow>
          <Text className="font-medium text-[15px] text-on-panel" numberOfLines={1}>
            {dhikr.name}
          </Text>
          <Text className="font-sans text-[11.5px] text-panel-muted">Hedef {dhikr.target} · zikre başla</Text>
        </View>
        <Text className="font-quran text-[24px] leading-[44px] text-on-panel" style={{ writingDirection: 'rtl' }} numberOfLines={1}>
          {dhikr.arabic}
        </Text>
      </CardPressable>

      <Card accessibilityLabel="Günün hadisi" className="gap-3 p-4">
        <View className="flex-row items-center justify-between">
          <Eyebrow>GÜNÜN HADİSİ</Eyebrow>
          <MoreLink label="Devamı" onPress={() => router.push({ pathname: '/hadisler/[id]', params: { id: hadith.id } })} />
        </View>
        <Text className="font-sans text-[14.5px] leading-[24px] text-text">{hadith.text}</Text>
        <Text className="font-sans text-[11px] tracking-label text-muted">{hadith.source.toLocaleUpperCase('tr')}</Text>
      </Card>
    </View>
  );
});
