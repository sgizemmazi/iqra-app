import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTabBarSpace } from '@/components/FloatingTabBar';
import { CardPressable, Eyebrow, ProgressLine, ScreenTitle, Segmented } from '@/components/ui';
import { normalizeTr } from '@/content/cities';
import { NumberStar } from '@/features/quran/components/NumberStar';
import {
  JUZ_COUNT,
  juzStartRef,
  locate,
  PAGE_COUNT,
  pageOf,
  pageRange,
  SURAHS,
  surahsOnPage,
  type Surah,
} from '@/features/quran/data';
import { openPage } from '@/features/quran/navigation';
import { useQuranStore } from '@/features/quran/store';
import { useTheme } from '@/theme/ThemeProvider';

type Tab = 'sure' | 'cuz' | 'yerimi';

export default function KuranScreen() {
  const { colors } = useTheme();
  const tabBarSpace = useTabBarSpace();
  const [tab, setTab] = useState<Tab>('sure');
  const [query, setQuery] = useState('');
  const load = useQuranStore((s) => s.load);

  useEffect(() => {
    load();
  }, [load]);

  const surahs = useMemo(() => {
    const q = normalizeTr(query);
    if (!q) return SURAHS;
    if (/^\d+$/.test(q)) return SURAHS.filter((s) => String(s.n).startsWith(q));
    return SURAHS.filter((s) => normalizeTr(s.tr).includes(q));
  }, [query]);

  const header = (
    <View className="gap-4 pb-3">
      <View className="pt-1">
        <ScreenTitle art="book" title="Kur’an-ı Kerîm" subtitle="604 sayfa · 114 sûre · 30 cüz" />
      </View>
      <ContinueHero />
      <Segmented
        value={tab}
        onChange={setTab}
        label="Kur'an görünümü"
        items={[
          { id: 'sure', label: 'Sûreler' },
          { id: 'cuz', label: 'Cüzler' },
          { id: 'yerimi', label: 'Yer imleri' },
        ]}
      />
      {tab === 'sure' && (
        <View className="min-h-11 flex-row items-center gap-2.5 rounded-card border border-hairline bg-surface px-3.5">
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" style={{ flexShrink: 0 }}>
            <Circle cx={11} cy={11} r={7} />
            <Path d="M20 20l-4-4" />
          </Svg>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Sûre ara (ör. Yâsîn veya 36)"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Sûre ara"
            autoCorrect={false}
            className="min-w-0 flex-1 py-3 text-base text-text"
            style={{ fontFamily: 'Poppins_400Regular' }}
          />
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      {tab === 'sure' && (
        <FlatList
          data={surahs}
          keyExtractor={(s) => String(s.n)}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: tabBarSpace }}
          ItemSeparatorComponent={() => <View className="ml-14 h-px bg-divider" />}
          ListEmptyComponent={<Text className="py-10 text-center font-sans text-sm text-muted">“{query}” ile eşleşen sûre yok.</Text>}
          initialNumToRender={14}
          renderItem={({ item }) => <SurahRow surah={item} />}
        />
      )}
      {tab === 'cuz' && (
        <FlatList
          data={Array.from({ length: JUZ_COUNT }, (_, i) => i + 1)}
          keyExtractor={(j) => String(j)}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: tabBarSpace }}
          ItemSeparatorComponent={() => <View className="ml-14 h-px bg-divider" />}
          renderItem={({ item }) => <JuzRow juz={item} />}
        />
      )}
      {tab === 'yerimi' && <BookmarkList header={header} bottom={tabBarSpace} />}
    </SafeAreaView>
  );
}

/** Kaldığın yerden: son okunan sayfa, yoksa Fâtiha. */
function ContinueHero() {
  const lastPage = useQuranStore((s) => s.lastPage);
  const furthest = useQuranStore((s) => s.furthestPage);
  const page = lastPage ?? 1;
  const first = locate(pageRange(page)[0]);
  const surah = SURAHS[first.surah - 1]!;
  const pct = Math.round((furthest / PAGE_COUNT) * 100);

  return (
    <CardPressable
      onPress={() => openPage(page)}
      accessibilityRole="button"
      accessibilityLabel={lastPage ? `Kaldığın yerden devam et: ${surah.tr} ${first.ayah}. ayet, sayfa ${page}` : 'Okumaya başla: Fâtiha'}
      tone="panel"
      className="gap-3 p-4">
      <View className="flex-row items-center justify-between">
        <Eyebrow onPanel>{lastPage ? 'KALDIĞIN YERDEN' : 'OKUMAYA BAŞLA'}</Eyebrow>
        <Text className="font-sans text-[11.5px] text-panel-muted" style={{ fontVariant: ['tabular-nums'] }}>
          Sayfa {page} / 604
        </Text>
      </View>
      <View className="flex-row items-end justify-between gap-3">
        <View className="min-w-0 flex-1">
          <Text className="font-light text-[24px] leading-[30px] tracking-display text-on-panel" numberOfLines={1}>
            {surah.tr} Sûresi
          </Text>
          <Text className="font-sans text-[12px] text-panel-muted">
            {first.ayah}. ayet · Hatim %{pct}
          </Text>
        </View>
        <View className="min-h-10 justify-center rounded-card bg-on-panel px-4">
          <Text className="font-medium text-[13px] text-panel">{lastPage ? 'Devam et' : 'Başla'}</Text>
        </View>
      </View>
      <ProgressLine value={pct / 100} tone="panel" />
    </CardPressable>
  );
}

function SurahRow({ surah }: { surah: Surah }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => openPage(surah.page)}
      accessibilityRole="button"
      accessibilityLabel={`${surah.n}. ${surah.tr} Sûresi, ${surah.type}, ${surah.ayahs} ayet, sayfa ${surah.page}`}
      className="min-h-[64px] flex-row items-center gap-3 active:opacity-60">
      <NumberStar n={surah.n} color={colors.platinum} textColor={colors.muted} />
      <View className="flex-1">
        <Text className="font-medium text-[15px] text-text">{surah.tr}</Text>
        <Text className="font-sans text-[11.5px] text-muted">
          {surah.type} · {surah.ayahs} ayet · s. {surah.page}
        </Text>
      </View>
      <Text className="font-quran text-[22px] leading-10 text-arabic">{surah.ar}</Text>
    </Pressable>
  );
}

function JuzRow({ juz }: { juz: number }) {
  const { colors } = useTheme();
  const start = juzStartRef(juz);
  const surah = SURAHS[start.surah - 1]!;
  const page = pageOf(start.index);
  return (
    <Pressable
      onPress={() => openPage(page)}
      accessibilityRole="button"
      accessibilityLabel={`${juz}. cüz, ${surah.tr} ${start.ayah}. ayetten başlar, sayfa ${page}`}
      className="min-h-[64px] flex-row items-center gap-3 active:opacity-60">
      <NumberStar n={juz} color={colors.platinum} textColor={colors.muted} />
      <View className="flex-1">
        <Text className="font-medium text-[15px] text-text">{juz}. Cüz</Text>
        <Text className="font-sans text-[11.5px] text-muted">
          {surah.tr} {start.ayah} · s. {page}
        </Text>
      </View>
    </Pressable>
  );
}

function BookmarkList({ header, bottom }: { header: React.ReactElement; bottom: number }) {
  const { colors } = useTheme();
  const bookmarks = useQuranStore((s) => s.bookmarks);
  return (
    <FlatList
      data={bookmarks}
      keyExtractor={(p) => String(p)}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom }}
      ItemSeparatorComponent={() => <View className="ml-14 h-px bg-divider" />}
      ListEmptyComponent={
        <View className="items-center gap-2 py-12">
          <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={1.6} strokeLinejoin="round">
            <Path d="M6 3h12v18l-6-4-6 4z" />
          </Svg>
          <Text className="font-medium text-[16px] text-text">Henüz yer imi yok</Text>
          <Text className="px-8 text-center font-sans text-[12.5px] text-muted">Okurken üstteki yer imi simgesine dokunarak sayfa kaydedebilirsin.</Text>
        </View>
      }
      renderItem={({ item }) => {
        const names = surahsOnPage(item).map((s) => s.tr).join(' · ');
        const first = locate(pageRange(item)[0]);
        return (
          <Pressable
            onPress={() => openPage(item)}
            accessibilityRole="button"
            accessibilityLabel={`Sayfa ${item}, ${names}`}
            className="min-h-[60px] flex-row items-center gap-3 active:opacity-60">
            <View className="w-10 items-center">
              <Svg width={20} height={20} viewBox="0 0 24 24" fill={colors.accent}>
                <Path d="M6 3h12v18l-6-4-6 4z" />
              </Svg>
            </View>
            <View className="flex-1">
              <Text className="font-medium text-[15px] text-text">Sayfa {item}</Text>
              <Text className="font-sans text-[11.5px] text-muted" numberOfLines={1}>
                {names} · {first.ayah}. ayetten
              </Text>
            </View>
          </Pressable>
        );
      }}
    />
  );
}
