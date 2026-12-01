import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { Eyebrow, Rule } from '@/components/ui';
import { searchCities, type City } from '@/content/cities';
import { useLocationStore, usePlace } from '@/features/prayer/useLocation';
import { useTheme } from '@/theme/ThemeProvider';

/** Konum seçimi: cihaz konumu veya 81 ilden biri. */
export default function KonumScreen() {
  const { colors } = useTheme();
  const { place, mode, status } = usePlace();
  const chooseCity = useLocationStore((s) => s.chooseCity);
  const useDeviceLocation = useLocationStore((s) => s.useDeviceLocation);
  const [query, setQuery] = useState('');
  const cities = useMemo(() => searchCities(query), [query]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const pickCity = async (city: City) => {
    Haptics.selectionAsync().catch(() => undefined);
    await chooseCity(city);
    close();
  };

  const pickDevice = async () => {
    Haptics.selectionAsync().catch(() => undefined);
    await useDeviceLocation();
    close();
  };

  const autoSelected = mode !== 'manual';

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top', 'left', 'right']}>
      <View className="flex-row items-center px-2 pt-1">
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Kapat" className="h-11 w-11 items-center justify-center">
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={2} strokeLinecap="round">
            <Path d="M6 6l12 12M18 6L6 18" />
          </Svg>
        </Pressable>
        <Text className="flex-1 text-center font-medium text-[16px] text-text">Konum seç</Text>
        <View className="w-11" />
      </View>
      <View className="mx-4 mt-1">
        <Rule />
      </View>

      <View className="mx-4 mt-3 min-h-11 flex-row items-center gap-2.5 rounded-card border border-hairline bg-surface px-3.5">
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" style={{ flexShrink: 0 }}>
          <Circle cx={11} cy={11} r={7} />
          <Path d="M20 20l-4-4" />
        </Svg>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="İl ara (ör. Konya veya 42)"
          placeholderTextColor={colors.muted}
          accessibilityLabel="İl ara"
          autoCorrect={false}
          autoCapitalize="words"
          returnKeyType="search"
          className="min-w-0 flex-1 py-3 font-sans text-base text-text"
          style={{ fontFamily: 'Poppins_400Regular' }}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Aramayı temizle" hitSlop={10}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round">
              <Path d="M7 7l10 10M17 7L7 17" />
            </Svg>
          </Pressable>
        )}
      </View>

      <FlatList
        data={cities}
        keyExtractor={(c) => String(c.plate)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40 }}
        ListHeaderComponent={
          query ? undefined : (
            <View className="mb-4">
              <Pressable
                onPress={pickDevice}
                accessibilityRole="radio"
                accessibilityState={{ checked: autoSelected }}
                className={`min-h-16 flex-row items-center gap-3 rounded-card border px-4 ${
                  autoSelected ? 'border-accent bg-accent-soft' : 'border-hairline bg-surface'
                }`}>
                <View className="h-10 w-10 items-center justify-center rounded-full bg-accent">
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors['on-accent']} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                    <Circle cx={12} cy={12} r={6} />
                    <Circle cx={12} cy={12} r={2} fill={colors['on-accent']} />
                  </Svg>
                </View>
                <View className="flex-1">
                  <Text className="font-medium text-[15px] text-text">Mevcut konumumu kullan</Text>
                  <Text className="font-sans text-[11.5px] text-muted" numberOfLines={1}>
                    {autoSelected
                      ? status === 'denied'
                        ? 'Konum izni kapalı, İstanbul kullanılıyor'
                        : place.label
                      : 'GPS ile otomatik bulunur'}
                  </Text>
                </View>
                {autoSelected && <Check color={colors.accent} />}
              </Pressable>
              <View className="mt-5 flex-row items-center gap-2.5 px-1">
                <Eyebrow>İLLER</Eyebrow>
                <View className="h-px flex-1 bg-hairline" />
              </View>
            </View>
          )
        }
        ItemSeparatorComponent={() => <View className="ml-14 h-px bg-divider" />}
        ListEmptyComponent={<Text className="py-10 text-center font-sans text-sm text-muted">“{query}” ile eşleşen il yok.</Text>}
        renderItem={({ item }) => {
          const selected = mode === 'manual' && place.label === item.name;
          return (
            <Pressable
              onPress={() => pickCity(item)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={item.name}
              className="min-h-[52px] flex-row items-center gap-3 active:opacity-60">
              <View className="w-10 items-center">
                <Text className="font-medium text-xs text-muted" style={{ fontVariant: ['tabular-nums'] }}>
                  {String(item.plate).padStart(2, '0')}
                </Text>
              </View>
              <Text className={`flex-1 text-[14.5px] ${selected ? 'font-medium text-accent' : 'font-sans text-text'}`}>{item.name}</Text>
              {selected && <Check color={colors.accent} />}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

function Check({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}
