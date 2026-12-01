import { Platform, Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useShadow } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

import { BeadsIcon, BookIcon, BookmarkCheckIcon, MosqueIcon, ScrollIcon } from './icons';

const ICONS = {
  index: MosqueIcon,
  kuran: BookIcon,
  hafizlik: BookmarkCheckIcon,
  zikir: BeadsIcon,
  hadis: ScrollIcon,
} as const;

/** Çubuğun yüksekliği: sayfalar içeriğin altına bu kadar yer bırakır. */
export const TAB_BAR_HEIGHT = 58;
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return TAB_BAR_HEIGHT + Math.max(insets.bottom, 10) + 8;
}

/**
 * Tam genişlik alt sekme çubuğu: mermer zemin, üstte saç teli çizgi,
 * ikonun üstünde safir gösterge ve ikonun altında etiket.
 */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const shadow = useShadow();

  // Ana sayfanın alt menüsü onaylanan ekran tasarımının içinde bulunuyor.
  // Aynı menünün ikinci kez görünmesini engelliyoruz; diğer sekmelerde mevcut
  // gezinme çubuğu aynen devam eder.
  if (state.routes[state.index]?.name === 'index') return null;

  return (
    <View
      accessibilityRole="tablist"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingBottom: Math.max(insets.bottom, 10),
        backgroundColor: colors.nav,
        borderTopWidth: 1,
        borderTopColor: colors['nav-border'],
        flexDirection: 'row',
        ...shadow.float,
      }}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key]!;
        const Icon = ICONS[route.name as keyof typeof ICONS] ?? MosqueIcon;
        const title = typeof options.title === 'string' ? options.title : route.name;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => undefined);
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={title}
            style={{ flex: 1, height: TAB_BAR_HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            {/* seçili sekmenin üstündeki safir gösterge */}
            <View
              style={{
                position: 'absolute',
                top: -1,
                height: 2,
                left: 22,
                right: 22,
                borderBottomLeftRadius: 2,
                borderBottomRightRadius: 2,
                backgroundColor: focused ? colors.accent : 'transparent',
              }}
            />
            <Icon size={21} filled={focused} color={focused ? colors.accent : colors['nav-inactive']} cutout={colors.nav} />
            <Text
              className={`text-[10px] ${focused ? 'font-medium text-accent' : 'font-sans text-nav-inactive'}`}
              numberOfLines={1}>
              {title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
