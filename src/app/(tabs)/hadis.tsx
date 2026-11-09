import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTabBarSpace } from '@/components/FloatingTabBar';
import { HadithActions, HadithRow } from '@/features/hadith/components';
import { hadithOfDay, KIRK_HADIS, searchHadiths, TOPICS } from '@/features/hadith/data';
import { useHadithStore } from '@/features/hadith/store';
import { useNow } from '@/features/prayer/useNow';
import { useTheme } from '@/theme/ThemeProvider';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export default function HadisScreen() {
  const { colors } = useTheme();
  const tabBarSpace = useTabBarSpace();
  const now = useNow(60_000);
  const load = useHadithStore((s) => s.load);
  const savedCount = useHadithStore((s) => s.saved.length);
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchHadiths(query), [query]);
  const today = hadithOfDay(now);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: tabBarSpace, gap: 16 }}>
        <Text className="font-bold text-2xl text-text">Hadisler</Text>

        <View className="min-h-12 flex-row items-center gap-2.5 rounded-2xl border border-border bg-surface px-3.5">
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round">
            <Circle cx={11} cy={11} r={7} />
            <Path d="M20 20l-4-4" />
          </Svg>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Kelime, konu veya kaynak ara"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Hadis ara"
            autoCorrect={false}
            returnKeyType="search"
            className="min-w-0 flex-1 py-3 text-base text-text"
            style={{ fontFamily: 'Poppins_400Regular' }}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Aramayı temizle" className="h-8 w-8 items-center justify-center">
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2.2} strokeLinecap="round">
                <Path d="M6 6l12 12M18 6L6 18" />
              </Svg>
            </Pressable>
          ) : null}
        </View>

        {query.trim() ? (
          <View>
            <Text className="pb-1 font-sans text-[13px] text-muted">{results.length} sonuç</Text>
            {results.map((h) => (
              <View key={h.id} className="border-b border-divider">
                <HadithRow hadith={h} />
              </View>
            ))}
            {results.length === 0 && <Text className="py-8 text-center font-sans text-sm text-muted">“{query}” ile eşleşen hadis yok.</Text>}
          </View>
        ) : (
          <>
            <View
              accessibilityLabel="Günün hadisi"
              className="gap-3 rounded-card border border-border bg-surface p-[18px]"
              style={{ shadowColor: '#14200E', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 2 }}>
              <View className="flex-row items-center justify-between">
                <Text className="font-semibold text-xs tracking-wider text-label">GÜNÜN HADİSİ</Text>
                <Text className="font-sans text-xs text-muted">
                  {now.getDate()} {MONTHS[now.getMonth()]}
                </Text>
              </View>
              {today.arabic ? (
                <Text className="font-naskh text-[22px] text-arabic" style={{ lineHeight: 44, textAlign: 'right', writingDirection: 'rtl' }}>
                  {today.arabic}
                </Text>
              ) : null}
              <Text className="font-medium text-[17px] leading-[26px] text-text">“{today.text}”</Text>
              <Text className="font-sans text-[13px] text-muted">{today.source}</Text>
              <HadithActions hadith={today} />
            </View>

            <View className="gap-2">
              <Text className="font-semibold text-[17px] text-text">Koleksiyonlar</Text>
              <View className="overflow-hidden rounded-[18px] border border-border bg-surface">
                <CollectionRow
                  badge="40"
                  tone="accent"
                  title="Kırk Hadis"
                  subtitle={`İmam Nevevî · ${KIRK_HADIS.length} hadis`}
                  onPress={() => router.push({ pathname: '/hadisler/liste', params: { c: 'kirk' } })}
                />
                <View className="ml-[62px] h-px bg-divider" />
                <CollectionRow
                  tone="label"
                  title="Kaydettiklerim"
                  subtitle={savedCount ? `${savedCount} hadis` : 'Henüz kayıt yok'}
                  onPress={() => router.push({ pathname: '/hadisler/liste', params: { c: 'kayitli' } })}
                />
              </View>
            </View>

            <View className="gap-2">
              <Text className="font-semibold text-[17px] text-text">Konular</Text>
              <View className="flex-row flex-wrap gap-2">
                {TOPICS.map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => router.push({ pathname: '/hadisler/liste', params: { konu: t } })}
                    accessibilityRole="link"
                    className="min-h-11 justify-center rounded-full border border-border bg-surface px-4 active:bg-panel">
                    <Text className="font-medium text-sm text-text">{t}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function CollectionRow({
  badge,
  tone,
  title,
  subtitle,
  onPress,
}: {
  badge?: string;
  tone: 'accent' | 'label';
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const c = tone === 'accent' ? colors['accent-strong'] : colors.label;
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={`${title}, ${subtitle}`} className="min-h-[60px] flex-row items-center gap-3 px-3.5 py-2.5 active:bg-divider">
      <View className={`h-9 w-9 items-center justify-center rounded-[10px] ${tone === 'accent' ? 'bg-accent-soft' : 'bg-label/15'}`}>
        {badge ? (
          <Text className="font-bold text-[13px]" style={{ color: c }}>
            {badge}
          </Text>
        ) : (
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.9} strokeLinejoin="round">
            <Path d="M6 3h12v18l-6-4-6 4z" />
          </Svg>
        )}
      </View>
      <View className="flex-1">
        <Text className="font-medium text-[15px] text-text">{title}</Text>
        <Text className="font-sans text-xs text-muted">{subtitle}</Text>
      </View>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M9 6l6 6-6 6" />
      </Svg>
    </Pressable>
  );
}
