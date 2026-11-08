import { Redirect, Tabs } from 'expo-router';

import { BeadsIcon, BookIcon, BookmarkCheckIcon, ClockIcon, ScrollIcon } from '@/components/icons';
import { useOnboarding } from '@/features/onboarding/useOnboarding';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabLayout() {
  const { colors } = useTheme();
  const onboardingDone = useOnboarding((s) => s.done);

  if (onboardingDone === false) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors['nav-inactive'],
        tabBarStyle: {
          backgroundColor: colors.nav,
          borderTopColor: colors['nav-border'],
        },
        tabBarLabelStyle: { fontFamily: 'Rubik_500Medium', fontSize: 11 },
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Vakitler', tabBarIcon: ({ color }) => <ClockIcon color={color} /> }}
      />
      <Tabs.Screen
        name="kuran"
        options={{ title: "Kur'an", tabBarIcon: ({ color }) => <BookIcon color={color} /> }}
      />
      <Tabs.Screen
        name="hafizlik"
        options={{ title: 'Hafızlık', tabBarIcon: ({ color }) => <BookmarkCheckIcon color={color} /> }}
      />
      <Tabs.Screen
        name="zikir"
        options={{ title: 'Zikir', tabBarIcon: ({ color }) => <BeadsIcon color={color} /> }}
      />
      <Tabs.Screen
        name="hadis"
        options={{ title: 'Hadis', tabBarIcon: ({ color }) => <ScrollIcon color={color} /> }}
      />
    </Tabs>
  );
}
