import { memo, useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { juzOf, locate, PAGE_COUNT, pageRange, SURAHS } from '@/features/quran/data';
import { openPage } from '@/features/quran/navigation';
import { useQuranStore } from '@/features/quran/store';
import { dayKey } from '@/features/home/prayerLog';
import { nextLesson, pageLabel } from '@/features/hifz/plan';
import { useHifzStore } from '@/features/hifz/store';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * "Kaldığın yerden": Kur'an (son okunan sayfa ve hatim ilerlemesi) ve hafızlık (günün dersi).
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
  const lastAyah = firstRef.ayah;

  return (
    <View className="gap-2.5">
      <Text className="px-1 font-semibold text-[17px] text-text">Kaldığın yerden</Text>
      <View className="flex-row gap-2.5">
        <ContinueCard
          onPress={() => (lastPage ? openPage(lastPage) : router.push('/kuran'))}
          tag="KUR'AN"
          title={lastPage ? `${lastSurah.tr} ${lastAyah}` : 'Okumaya başla'}
          subtitle={lastPage ? `Sayfa ${lastPage} · ${juzOf(pageRange(lastPage)[0])}. cüz` : 'Fâtiha · Sayfa 1'}
          progress={furthest / PAGE_COUNT}
          progressLabel={`Hatim %${Math.round((furthest / PAGE_COUNT) * 100)}`}
          iconBg="bg-accent-soft"
          icon={
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M3 5.5C5.5 4.5 8.5 4.5 12 6c3.5-1.5 6.5-1.5 9-.5v13c-2.5-1-5.5-1-9 .5-3.5-1.5-6.5-1.5-9-.5z" />
              <Path d="M12 6v13.5" />
            </Svg>
          }
        />
        <ContinueCard
          onPress={() => router.push('/hafizlik')}
          tag="HAFIZLIK"
          title={memorized.length === 0 ? 'İlk dersin' : todayLesson?.length ? 'Ders tamam' : 'Bugünkü ders'}
          subtitle={lessonPage ? pageLabel(lessonPage) : 'Hatim tamam'}
          progress={memorized.length / PAGE_COUNT}
          progressLabel={`${memorized.length} / ${PAGE_COUNT} sayfa`}
          iconBg="bg-label/15"
          icon={
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.label} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M5.5 4.5A1.5 1.5 0 0 1 7 3h10a1.5 1.5 0 0 1 1.5 1.5V21l-6.5-4.2L5.5 21z" />
              <Path d="M9 10l2 2 4-4" />
            </Svg>
          }
        />
      </View>
    </View>
  );
});

function ContinueCard({
  onPress,
  tag,
  title,
  subtitle,
  progress,
  progressLabel,
  icon,
  iconBg,
}: {
  onPress: () => void;
  tag: string;
  title: string;
  subtitle: string;
  progress: number;
  progressLabel: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`${tag}: ${title}, ${subtitle}`}
      className="flex-1 gap-2 rounded-card bg-surface p-3.5 active:opacity-80"
      style={{ shadowColor: '#14200E', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
      <View className="flex-row items-center justify-between">
        <View className={`h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>{icon}</View>
        <Text className="font-semibold text-[11px] tracking-widest text-muted">{tag}</Text>
      </View>
      <View>
        <Text className="font-semibold text-[15px] text-text">{title}</Text>
        <Text className="font-sans text-xs text-muted">{subtitle}</Text>
      </View>
      <View className="gap-1">
        <View className="h-[5px] overflow-hidden rounded-full bg-divider">
          <View className="h-full rounded-full bg-accent" style={{ width: `${Math.round(progress * 100)}%` }} />
        </View>
        <Text className="font-sans text-[11px] text-muted">{progressLabel}</Text>
      </View>
    </Pressable>
  );
}
