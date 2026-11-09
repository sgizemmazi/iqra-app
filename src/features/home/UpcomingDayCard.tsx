import { memo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { formatDate, weekday } from '@/features/prayer/format';

import { nextReligiousDay } from './religiousDays';

const HICRI_AYLAR = [
  'Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir',
  'Recep', 'Şâban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce',
];

/** Yaklaşan kandil / bayram ve kalan gün. */
export const UpcomingDayCard = memo(function UpcomingDayCard({ today }: { today: Date }) {
  const next = nextReligiousDay(today);
  if (!next) return null;

  const title = next.names.map(shortName).join(' · ');
  const dateLine = `${formatDate(next.date).replace(/ \d{4}$/, '')} ${weekday(next.date)} · ${next.hijri.day} ${HICRI_AYLAR[next.hijri.month - 1]} ${next.hijri.year}`;
  const left = next.daysLeft === 0 ? 'Bugün' : next.daysLeft === 1 ? 'Yarın' : null;

  return (
    <View
      accessible
      accessibilityLabel={`Yaklaşan dinî gün: ${next.names.join(' ve ')}, ${dateLine}. ${left ?? `${next.daysLeft} gün kaldı`}`}
      className="flex-row items-center gap-3.5 rounded-card bg-panel px-4 py-3.5">
      <View className="h-11 w-11 items-center justify-center rounded-[14px] bg-on-panel/10">
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <Path d="M14.5 3.5a8.5 8.5 0 1 0 6 14.5A7 7 0 0 1 14.5 3.5z" fill="#E9C978" />
          <Path d="M18 4l.7 1.6 1.6.7-1.6.7L18 8.6l-.7-1.6-1.6-.7 1.6-.7z" fill="#E9C978" />
        </Svg>
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="font-semibold text-[11px] tracking-widest text-panel-accent">YAKLAŞAN DİNÎ GÜN</Text>
        <Text className="font-semibold text-[15px] text-on-panel">{title}</Text>
        <Text className="font-sans text-xs text-panel-muted" numberOfLines={1}>
          {dateLine}
        </Text>
      </View>
      <View className="items-center">
        {left ? (
          <Text className="font-bold text-lg text-on-panel">{left}</Text>
        ) : (
          <>
            <Text className="font-bold text-[28px] leading-8 text-on-panel">{next.daysLeft}</Text>
            <Text className="font-sans text-xs text-panel-muted">gün</Text>
          </>
        )}
      </View>
    </View>
  );
});

/** Kartta kısa ad: "Üç Ayların Başlangıcı" → "Üç Aylar" */
function shortName(name: string): string {
  return name === 'Üç Ayların Başlangıcı' ? 'Üç Aylar' : name;
}
