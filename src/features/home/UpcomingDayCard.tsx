import { memo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Eyebrow } from '@/components/ui';
import { formatDate, weekday } from '@/features/prayer/format';
import { useTheme } from '@/theme/ThemeProvider';

import { nextReligiousDay } from './religiousDays';

const HICRI_AYLAR = [
  'Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir',
  'Recep', 'Şâban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce',
];

/** Yaklaşan kandil / bayram ve kalan gün: solunda safir şerit olan düz kart. */
export const UpcomingDayCard = memo(function UpcomingDayCard({ today }: { today: Date }) {
  const { colors } = useTheme();
  const next = nextReligiousDay(today);
  if (!next) return null;

  const title = next.names.map(shortName).join(' · ');
  const dateLine = `${formatDate(next.date).replace(/ \d{4}$/, '')} ${weekday(next.date)} · ${next.hijri.day} ${HICRI_AYLAR[next.hijri.month - 1]} ${next.hijri.year}`;
  const left = next.daysLeft === 0 ? 'Bugün' : next.daysLeft === 1 ? 'Yarın' : null;

  return (
    <View
      accessible
      accessibilityLabel={`Yaklaşan dinî gün: ${next.names.join(' ve ')}, ${dateLine}. ${left ?? `${next.daysLeft} gün kaldı`}`}
      className="flex-row items-center gap-3.5 overflow-hidden rounded-card border border-hairline bg-surface py-3.5 pl-4 pr-4">
      <View className="absolute bottom-0 left-0 top-0 w-1 bg-accent" />
      <Svg width={22} height={22} viewBox="0 0 24 24" style={{ marginLeft: 2 }}>
        <Path d="M14.5 3.5a8.5 8.5 0 1 0 6 14.5A7 7 0 0 1 14.5 3.5z" fill={colors.accent} />
      </Svg>
      <View className="min-w-0 flex-1 gap-0.5">
        <Eyebrow>YAKLAŞAN DİNÎ GÜN</Eyebrow>
        <Text className="font-medium text-[15px] text-text" numberOfLines={1}>
          {title}
        </Text>
        <Text className="font-sans text-[11.5px] text-muted" numberOfLines={1}>
          {dateLine}
        </Text>
      </View>
      <View className="items-center">
        {left ? (
          <Text className="font-medium text-[15px] text-accent">{left}</Text>
        ) : (
          <>
            <Text className="font-light text-[26px] leading-7 text-accent" style={{ fontVariant: ['tabular-nums'] }}>
              {next.daysLeft}
            </Text>
            <Text className="font-sans text-[10px] tracking-label text-muted">GÜN</Text>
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
