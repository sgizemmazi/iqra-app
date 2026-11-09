import { Redirect, Tabs } from 'expo-router';

import { FloatingTabBar } from '@/components/FloatingTabBar';
import { useOnboarding } from '@/features/onboarding/useOnboarding';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabLayout() {
  const { colors } = useTheme();
  const onboardingDone = useOnboarding((s) => s.done);

  if (onboardingDone === false) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      // Yazısız, yüzen menü; sayfalar altına menü kadar boşluk bırakır (useTabBarSpace)
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Vakitler' }} />
      <Tabs.Screen name="kuran" options={{ title: "Kur'an" }} />
      <Tabs.Screen name="hafizlik" options={{ title: 'Hafızlık' }} />
      <Tabs.Screen name="zikir" options={{ title: 'Zikir' }} />
      <Tabs.Screen name="hadis" options={{ title: 'Hadis' }} />
    </Tabs>
  );
}
