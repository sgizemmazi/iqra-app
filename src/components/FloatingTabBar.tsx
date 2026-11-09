import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeProvider';

import { BeadsIcon, BookIcon, BookmarkCheckIcon, MosqueIcon, ScrollIcon } from './icons';

const ICONS = {
  index: MosqueIcon,
  kuran: BookIcon,
  hafizlik: BookmarkCheckIcon,
  zikir: BeadsIcon,
  hadis: ScrollIcon,
} as const;

/** Menünün yüksekliği ve alttan boşluğu: sayfalar içeriğin altına bu kadar yer bırakır. */
export const TAB_BAR_HEIGHT = 64;
export const TAB_BAR_MARGIN = 12;
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return TAB_BAR_HEIGHT + TAB_BAR_MARGIN + Math.max(insets.bottom, 8) + 12;
}

/** Yazısız, yüzen alt menü: seçili sekme dolu ikon ve altında nokta. */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 8) + TAB_BAR_MARGIN - 4 }}>
      <View
        accessibilityRole="tablist"
        style={{
          marginHorizontal: 20,
          height: TAB_BAR_HEIGHT,
          borderRadius: 26,
          backgroundColor: colors.nav,
          borderWidth: 1,
          borderColor: colors['nav-border'],
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingHorizontal: 8,
          shadowColor: scheme === 'dark' ? '#000000' : '#2A3A1C',
          shadowOpacity: scheme === 'dark' ? 0.45 : 0.14,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 10 },
          elevation: 12,
        }}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key]!;
          const Icon = ICONS[route.name as keyof typeof ICONS] ?? MosqueIcon;

          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              Haptics.selectionAsync().catch(() => undefined);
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
              accessibilityLabel={typeof options.title === 'string' ? options.title : route.name}
              hitSlop={4}
              style={{ flex: 1, height: TAB_BAR_HEIGHT, alignItems: 'center', justifyContent: 'center' }}>
              <TabIcon focused={focused}>
                <Icon
                  size={25}
                  filled={focused}
                  color={focused ? colors.accent : colors.text}
                  cutout={colors.nav}
                />
              </TabIcon>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Seçilince ikon hafifçe yukarı kalkar, altında nokta belirir. */
function TabIcon({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  const { colors } = useTheme();
  const t = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(t, {
      toValue: focused ? 1 : 0,
      useNativeDriver: Platform.OS !== 'web',
      speed: 18,
      bounciness: 6,
    }).start();
  }, [focused, t]);

  const lift = t.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={{ transform: [{ translateY: lift }] }}>{children}</Animated.View>
      <Animated.View
        style={{
          position: 'absolute',
          bottom: -9,
          width: 5,
          height: 5,
          borderRadius: 3,
          backgroundColor: colors.accent,
          opacity: t,
          transform: [{ scale: t }],
        }}
      />
    </View>
  );
}
