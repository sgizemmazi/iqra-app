import { Text } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BeadsIcon, BookIcon, BookmarkCheckIcon, ClockIcon, ScrollIcon } from '@/components/icons';
import { useOnboarding } from '@/features/onboarding/useOnboarding';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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
          height: 62 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom + 6,
        },
        // Poppins'in satır yüksekliği büyük: etiketi kendimiz çiziyoruz ki alttan kesilmesin
        tabBarLabel: ({ color, children }) => (
          <Text style={{ color, fontFamily: 'Poppins_500Medium', fontSize: 11, lineHeight: 16, marginTop: 2 }}>
            {children}
          </Text>
        ),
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
