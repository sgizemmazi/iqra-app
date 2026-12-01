import { Pressable, Share, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { Rule } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

import { hadithHeadline, type HadithItem } from './data';
import { useHadithStore } from './store';

export function shareHadith(h: HadithItem) {
  Share.share({ message: `“${h.text}”\n\n${h.source}\n\n— iQra` }).catch(() => undefined);
}

export function openHadith(h: HadithItem, list?: string) {
  router.push({ pathname: '/hadisler/[id]', params: list ? { id: h.id, liste: list } : { id: h.id } });
}

/** Kaydet / Paylaş satırı */
export function HadithActions({ hadith }: { hadith: HadithItem }) {
  const { colors } = useTheme();
  const saved = useHadithStore((s) => s.saved.includes(hadith.id));
  const toggle = useHadithStore((s) => s.toggle);
  return (
    <View className="gap-2.5 pt-1">
      <Rule />
      <View className="flex-row gap-2">
        <Pressable
          onPress={() => toggle(hadith.id)}
          accessibilityRole="button"
          accessibilityState={{ selected: saved }}
          className={`min-h-10 flex-row items-center gap-2 rounded-card border px-3.5 ${
            saved ? 'border-accent bg-accent-soft' : 'border-hairline bg-surface'
          }`}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill={saved ? colors.accent : 'none'} stroke={saved ? colors.accent : colors.text} strokeWidth={1.8} strokeLinejoin="round">
            <Path d="M6 3h12v18l-6-4-6 4z" />
          </Svg>
          <Text className={`font-sans text-[13px] ${saved ? 'text-accent' : 'text-text'}`}>{saved ? 'Kaydedildi' : 'Kaydet'}</Text>
        </Pressable>
        <Pressable
          onPress={() => shareHadith(hadith)}
          accessibilityRole="button"
          className="min-h-10 flex-row items-center gap-2 rounded-card border border-hairline bg-surface px-3.5 active:bg-accent-soft">
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 3v12M7 8l5-5 5 5" />
            <Path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
          </Svg>
          <Text className="font-sans text-[13px] text-text">Paylaş</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Liste satırı */
export function HadithRow({ hadith, list }: { hadith: HadithItem; list?: string }) {
  const { colors } = useTheme();
  const saved = useHadithStore((s) => s.saved.includes(hadith.id));
  return (
    <Pressable
      onPress={() => openHadith(hadith, list)}
      accessibilityRole="link"
      accessibilityLabel={`${hadithHeadline(hadith)}. ${hadith.source}`}
      className="min-h-[64px] flex-row items-center gap-3 py-3 active:opacity-70">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-accent-soft">
        {hadith.n ? (
          <Text className="font-medium text-[13px] text-accent">{hadith.n}</Text>
        ) : (
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth={2} strokeLinecap="round">
            <Path d="M6 3h9l4 4v14H6z" />
            <Path d="M9 11h7M9 15h7" />
          </Svg>
        )}
      </View>
      <View className="min-w-0 flex-1">
        <Text className="font-medium text-[14.5px] leading-[20px] text-text" numberOfLines={2}>
          {hadithHeadline(hadith)}
        </Text>
        <Text className="font-sans text-[11.5px] text-muted" numberOfLines={1}>
          {hadith.source}
        </Text>
      </View>
      {saved && (
        <Svg width={16} height={16} viewBox="0 0 24 24" fill={colors.accent} stroke={colors.accent} strokeWidth={1.8} strokeLinejoin="round">
          <Path d="M6 3h12v18l-6-4-6 4z" />
        </Svg>
      )}
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M9 6l6 6-6 6" />
      </Svg>
    </Pressable>
  );
}

export function BackHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { colors } = useTheme();
  return (
    <View className="gap-2 px-2 pb-2">
      <View className="flex-row items-center gap-1">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/hadis'))}
          accessibilityRole="button"
          accessibilityLabel="Geri"
          className="h-11 w-11 items-center justify-center rounded-full active:bg-divider">
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M15 5l-7 7 7 7" />
          </Svg>
        </Pressable>
        <View className="flex-1">
          <Text className="font-light text-[26px] leading-[30px] tracking-display text-text" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? <Text className="font-sans text-[11.5px] text-muted">{subtitle}</Text> : null}
        </View>
      </View>
      <View className="px-2">
        <Rule />
      </View>
    </View>
  );
}
