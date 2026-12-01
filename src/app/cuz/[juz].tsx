import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Rule } from '@/components/ui';
import { JUZ_COUNT, locate, pageRange, SURAHS } from '@/features/quran/data';
import { openPage } from '@/features/quran/navigation';
import { juzPages, juzProgress } from '@/features/hifz/plan';
import { useHifzStore } from '@/features/hifz/store';
import { useTheme } from '@/theme/ThemeProvider';

/** Cüz ayrıntısı: sayfa sayfa ezber işaretleme. */
export default function JuzScreen() {
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ juz: string }>();
  const juz = Math.max(1, Math.min(JUZ_COUNT, Number(params.juz) || 1));
  const load = useHifzStore((s) => s.load);
  const memorizedArr = useHifzStore((s) => s.memorized);
  const togglePage = useHifzStore((s) => s.togglePage);
  const setJuz = useHifzStore((s) => s.setJuz);

  useEffect(() => {
    load();
  }, [load]);

  const memorized = useMemo(() => new Set(memorizedArr), [memorizedArr]);
  const [a, b] = juzPages(juz);
  const pages = useMemo(() => Array.from({ length: b - a + 1 }, (_, i) => a + i), [a, b]);
  const { done, total } = juzProgress(juz, memorized);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-row items-center gap-2 px-2 pb-2">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/hafizlik'))}
          accessibilityRole="button"
          accessibilityLabel="Geri"
          className="h-11 w-11 items-center justify-center rounded-full active:bg-divider">
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M15 5l-7 7 7 7" />
          </Svg>
        </Pressable>
        <View className="flex-1">
          <Text className="font-light text-[26px] leading-[30px] tracking-display text-text">{juz}. Cüz</Text>
          <Text className="font-sans text-[11.5px] text-muted" style={{ fontVariant: ['tabular-nums'] }}>
            Sayfa {a}–{b} · {done}/{total} ezber
          </Text>
        </View>
      </View>
      <View className="mx-4 pb-1">
        <Rule />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 14 }}>
        <View className="h-1 overflow-hidden rounded-full bg-divider">
          <View className="h-full rounded-full bg-accent" style={{ width: `${(done / total) * 100}%` }} />
        </View>

        <View className="flex-row gap-2">
          <Pressable
            onPress={() => setJuz(juz, true)}
            disabled={done === total}
            accessibilityRole="button"
            className={`min-h-11 flex-1 items-center justify-center rounded-card bg-accent px-3 active:opacity-80 ${done === total ? 'opacity-50' : ''}`}>
            <Text className="font-medium text-[13px] tracking-wide text-on-accent">Tümünü ezberledim</Text>
          </Pressable>
          <Pressable
            onPress={() => setJuz(juz, false)}
            disabled={done === 0}
            accessibilityRole="button"
            className={`min-h-11 flex-1 items-center justify-center rounded-card border border-hairline bg-surface px-3 active:opacity-80 ${done === 0 ? 'opacity-50' : ''}`}>
            <Text className="font-medium text-[13px] tracking-wide text-text">Temizle</Text>
          </Pressable>
        </View>

        <Text className="font-sans text-[11.5px] leading-[17px] text-muted">Sayfaya dokun: ezberlendi olarak işaretle. Uzun bas: mushafta aç.</Text>

        <View className="flex-row flex-wrap" style={{ marginHorizontal: -4 }}>
          {pages.map((p) => {
            const on = memorized.has(p);
            const s = SURAHS[locate(pageRange(p)[0]).surah - 1]!;
            return (
              <View key={p} style={{ width: '25%', padding: 4 }}>
                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => undefined);
                    togglePage(p);
                  }}
                  onLongPress={() => openPage(p)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`Sayfa ${p}, ${s.tr}`}
                  accessibilityHint="Uzun basınca mushafta açılır"
                  className={`min-h-[60px] items-center justify-center rounded-card px-1 active:opacity-70 ${
                    on ? 'bg-accent' : 'border border-hairline bg-surface'
                  }`}>
                  <Text className={`font-light text-[17px] ${on ? 'text-on-accent' : 'text-text'}`} style={{ fontVariant: ['tabular-nums'] }}>
                    {p}
                  </Text>
                  <Text className={`font-sans text-[10px] ${on ? 'text-on-accent' : 'text-muted'}`} numberOfLines={1}>
                    {s.tr}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
