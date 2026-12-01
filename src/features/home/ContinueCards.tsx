import { memo, useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { Card, ProgressLine, SectionHeader } from '@/components/ui';
import { juzOf, locate, PAGE_COUNT, pageRange, SURAHS } from '@/features/quran/data';
import { openPage } from '@/features/quran/navigation';
import { useQuranStore } from '@/features/quran/store';
import { dayKey } from '@/features/home/prayerLog';
import { nextLesson, pageLabel } from '@/features/hifz/plan';
import { useHifzStore } from '@/features/hifz/store';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * "Kaldığın yerden": Kur'an (son okunan sayfa ve hatim ilerlemesi) ve hafızlık (günün dersi).
 * İki ayrı kart yerine tek listede iki satır.
 */
export const ContinueCards = memo(function ContinueCards() {
  const { colors } = useTheme();
  const load = useQuranStore((s) => s.load);
  const lastPage = useQuranStore((s) => s.lastPage);
  const furthest = useQuranStore((s) => s.furthestPage);
  const loadHifz = useHifzStore((s) => s.load);
  const memorized = useHifzStore((s) => s.memorized);
  const dailyNew = useHifzStore((s) => s.dailyNew);
  const direction = useHifzStore((s) => s.direction);
  const todayLesson = useHifzStore((s) => s.log[dayKey(new Date())]?.ders);
  useEffect(() => {
    load();
    loadHifz();
  }, [load, loadHifz]);
  const lessonPage = todayLesson?.[0] ?? nextLesson(new Set(memorized), dailyNew, direction)[0];
  const firstRef = locate(pageRange(lastPage ?? 1)[0]);
  const lastSurah = SURAHS[firstRef.surah - 1]!;

  return (
    <View className="gap-3">
      <SectionHeader title="Kaldığın yerden" />
      <Card>
        <ContinueRow
          onPress={() => (lastPage ? openPage(lastPage) : router.push('/kuran'))}
          tag="Kur'an"
          title={lastPage ? `${lastSurah.tr} ${firstRef.ayah}` : 'Okumaya başla'}
          subtitle={lastPage ? `Sayfa ${lastPage} · ${juzOf(pageRange(lastPage)[0])}. cüz` : 'Fâtiha · Sayfa 1'}
          progress={furthest / PAGE_COUNT}
          progressLabel={`Hatim %${Math.round((furthest / PAGE_COUNT) * 100)}`}
          icon={
            <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M3 5.5C5.5 4.5 8.5 4.5 12 6c3.5-1.5 6.5-1.5 9-.5v13c-2.5-1-5.5-1-9 .5-3.5-1.5-6.5-1.5-9-.5z" />
              <Path d="M12 6v13.5" />
            </Svg>
          }
        />
        <View className="ml-[58px] h-px bg-hairline" />
        <ContinueRow
          onPress={() => router.push('/hafizlik')}
          tag="Hafızlık"
          title={memorized.length === 0 ? 'İlk dersin' : todayLesson?.length ? 'Ders tamam' : 'Bugünkü ders'}
          subtitle={lessonPage ? pageLabel(lessonPage) : 'Hatim tamam'}
          progress={memorized.length / PAGE_COUNT}
          progressLabel={`${memorized.length} / ${PAGE_COUNT} sayfa`}
          icon={
            <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M5.5 4.5A1.5 1.5 0 0 1 7 3h10a1.5 1.5 0 0 1 1.5 1.5V21l-6.5-4.2L5.5 21z" />
              <Path d="M9 10l2 2 4-4" />
            </Svg>
          }
        />
      </Card>
    </View>
  );
});

function ContinueRow({
  onPress,
  tag,
  title,
  subtitle,
  progress,
  progressLabel,
  icon,
}: {
  onPress: () => void;
  tag: string;
  title: string;
  subtitle: string;
  progress: number;
  progressLabel: string;
  icon: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`${tag}: ${title}, ${subtitle}, ${progressLabel}`}
      className="flex-row items-center gap-3 px-3.5 py-3 active:bg-accent-soft">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-accent-soft">{icon}</View>
      <View className="min-w-0 flex-1 gap-1">
        <View className="flex-row items-baseline gap-2">
          <Text className="font-medium text-[15px] text-text" numberOfLines={1}>
            {title}
          </Text>
          <Text className="font-sans text-[10px] tracking-label text-muted">{tag.toLocaleUpperCase('tr')}</Text>
        </View>
        <Text className="font-sans text-[11.5px] text-muted" numberOfLines={1}>
          {subtitle}
        </Text>
        <View className="mt-0.5 flex-row items-center gap-2">
          <View className="flex-1">
            <ProgressLine value={progress} />
          </View>
          <Text className="font-sans text-[10.5px] text-muted" style={{ fontVariant: ['tabular-nums'] }}>
            {progressLabel}
          </Text>
        </View>
      </View>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M9 6l6 6-6 6" />
      </Svg>
    </Pressable>
  );
}
