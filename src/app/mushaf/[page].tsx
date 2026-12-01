import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { MushafPage } from '@/features/quran/components/MushafPage';
import { juzOf, locate, PAGE_COUNT, pageRange, SURAHS } from '@/features/quran/data';
import { FONT_MAX, FONT_MIN, useQuranStore } from '@/features/quran/store';
import { useTheme } from '@/theme/ThemeProvider';

const PAGES = Array.from({ length: PAGE_COUNT }, (_, i) => i + 1);

/**
 * Mushaf okuyucu. Sayfalar gerçek mushaftaki gibi sağdan sola çevrilir
 * (parmağı sağa kaydırınca sonraki sayfa). Okunan sayfa kaydedilir.
 */
export default function MushafScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [listH, setListH] = useState(0);
  const params = useLocalSearchParams<{ page: string }>();
  const startPage = Math.max(1, Math.min(PAGE_COUNT, Number(params.page) || 1));

  const load = useQuranStore((s) => s.load);
  const setPage = useQuranStore((s) => s.setPage);
  const bookmarks = useQuranStore((s) => s.bookmarks);
  const toggleBookmark = useQuranStore((s) => s.toggleBookmark);
  const mode = useQuranStore((s) => s.mode);
  const setMode = useQuranStore((s) => s.setMode);
  const fontSize = useQuranStore((s) => s.fontSize);
  const script = useQuranStore((s) => s.script);
  const setScript = useQuranStore((s) => s.setScript);
  const setFontSize = useQuranStore((s) => s.setFontSize);

  const [page, setCurrent] = useState(startPage);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    load().then(() => setPage(startPage));
  }, [load, setPage, startPage]);

  const onViewable = useRef(({ viewableItems }: { viewableItems: { item?: unknown }[] }) => {
    const v = viewableItems[0]?.item;
    if (typeof v === 'number') {
      setCurrent(v);
      useQuranStore.getState().setPage(v);
    }
  }).current;

  const listRef = useRef<FlatList<number>>(null);
  const goTo = useCallback((p: number) => {
    listRef.current?.scrollToIndex({ index: Math.max(0, Math.min(PAGE_COUNT - 1, p - 1)), animated: true });
  }, []);

  const first = locate(pageRange(page)[0]);
  const surah = SURAHS[first.surah - 1]!;
  const bookmarked = bookmarks.includes(page);
  const renderItem = useCallback(
    ({ item }: { item: number }) => <MushafPage page={item} mode={mode} fontSize={fontSize} width={width} height={listH} script={script} />,
    [mode, fontSize, width, listH, script],
  );
  const getItemLayout = useMemo(
    () => (_: unknown, index: number) => ({ length: width, offset: width * index, index }),
    [width],
  );

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top', 'bottom']}>
      {/* üst çubuk */}
      <View className="flex-row items-center gap-1 px-2 pb-1">
        <IconButton label="Geri" onPress={() => (router.canGoBack() ? router.back() : router.replace('/kuran'))}>
          <Path d="M15 6l-6 6 6 6" />
        </IconButton>
        <View className="flex-1 items-center">
          <Text className="font-medium text-[15px] leading-[20px] text-text" numberOfLines={1}>
            {surah.tr} Sûresi
          </Text>
          <Text className="font-sans text-[10.5px] tracking-label text-muted" style={{ fontVariant: ['tabular-nums'] }}>
            SAYFA {page} · {juzOf(pageRange(page)[0])}. CÜZ
          </Text>
        </View>
        <IconButton
          label={bookmarked ? 'Yer imini kaldır' : 'Yer imi ekle'}
          pressed={bookmarked}
          onPress={() => {
            Haptics.selectionAsync().catch(() => undefined);
            toggleBookmark(page);
          }}>
          <Path d="M6 3h12v18l-6-4-6 4z" fill={bookmarked ? colors.accent : 'none'} stroke={bookmarked ? colors.accent : colors.text} />
        </IconButton>
        <IconButton label="Okuma ayarları" pressed={settingsOpen} onPress={() => setSettingsOpen((v) => !v)}>
          <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
          <Path d="M16 5v4M10 15v4" />
        </IconButton>
      </View>

      {settingsOpen && (
        <View className="mx-3 mb-2 gap-2 rounded-card border border-hairline bg-surface p-2">
          <View accessibilityRole="tablist" className="flex-row gap-1 rounded-card border border-hairline bg-bg p-1">
            {(['bilgisayar', 'osmani'] as const).map((sc) => (
              <Pressable
                key={sc}
                onPress={() => setScript(sc)}
                accessibilityRole="tab"
                accessibilityState={{ selected: script === sc }}
                className={`min-h-9 flex-1 items-center justify-center rounded-md ${
                  script === sc ? 'bg-surface' : ''
                }`}>
                <Text className={`text-[13px] ${script === sc ? 'font-medium text-text' : 'font-sans text-muted'}`}>
                  {sc === 'bilgisayar' ? 'Bilgisayar hattı' : 'Osmanî hat'}
                </Text>
              </Pressable>
            ))}
          </View>
          <View className="flex-row items-center gap-3">
          <View accessibilityRole="tablist" className="flex-1 flex-row gap-1 rounded-card border border-hairline bg-bg p-1">
            {(['mushaf', 'meal'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === m }}
                className={`min-h-9 flex-1 items-center justify-center rounded-md ${
                  mode === m ? 'bg-surface' : ''
                }`}>
                <Text className={`text-[13px] ${mode === m ? 'font-medium text-text' : 'font-sans text-muted'}`}>
                  {m === 'mushaf' ? 'Mushaf' : 'Meal'}
                </Text>
              </Pressable>
            ))}
          </View>
          <View className="flex-row items-center gap-1">
            <Pressable
              onPress={() => setFontSize(fontSize - 2)}
              disabled={fontSize <= FONT_MIN}
              accessibilityRole="button"
              accessibilityLabel="Yazıyı küçült"
              className="h-11 w-11 items-center justify-center rounded-card border border-hairline bg-bg active:opacity-70">
              <Text className="font-medium text-[14px] text-text">A−</Text>
            </Pressable>
            <Pressable
              onPress={() => setFontSize(fontSize + 2)}
              disabled={fontSize >= FONT_MAX}
              accessibilityRole="button"
              accessibilityLabel="Yazıyı büyüt"
              className="h-11 w-11 items-center justify-center rounded-card border border-hairline bg-bg active:opacity-70">
              <Text className="font-medium text-[18px] text-text">A+</Text>
            </Pressable>
          </View>
          </View>
        </View>
      )}

      <FlatList
        ref={listRef}
        data={PAGES}
        keyExtractor={(p) => String(p)}
        horizontal
        inverted
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={startPage - 1}
        getItemLayout={getItemLayout}
        initialNumToRender={1}
        maxToRenderPerBatch={1}
        windowSize={3}
        removeClippedSubviews
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        extraData={`${mode}-${fontSize}-${listH}-${script}`}
        onLayout={(e) => setListH(Math.round(e.nativeEvent.layout.height))}
        renderItem={renderItem}
        style={{ flex: 1 }}
      />

      {/* sayfa geçişi */}
      <View className="flex-row items-center justify-between px-4 pt-1">
        <Pressable
          onPress={() => goTo(page + 1)}
          disabled={page >= PAGE_COUNT}
          accessibilityRole="button"
          accessibilityLabel="Sonraki sayfa"
          className="min-h-11 flex-row items-center gap-1 px-2 active:opacity-60">
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round">
            <Path d="M15 6l-6 6 6 6" />
          </Svg>
          <Text className="font-sans text-[12px] text-muted">Sonraki</Text>
        </Pressable>
        <Text className="font-sans text-[10.5px] tracking-wide text-muted">{first.ayah}. ayetten başlar</Text>
        <Pressable
          onPress={() => goTo(page - 1)}
          disabled={page <= 1}
          accessibilityRole="button"
          accessibilityLabel="Önceki sayfa"
          className="min-h-11 flex-row items-center gap-1 px-2 active:opacity-60">
          <Text className="font-sans text-[12px] text-muted">Önceki</Text>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round">
            <Path d="M9 6l6 6-6 6" />
          </Svg>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function IconButton({
  label,
  onPress,
  pressed,
  children,
}: {
  label: string;
  onPress: () => void;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={pressed === undefined ? undefined : { selected: pressed }}
      className={`h-11 w-11 items-center justify-center rounded-full ${pressed ? 'bg-accent-soft' : ''}`}>
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </Svg>
    </Pressable>
  );
}
