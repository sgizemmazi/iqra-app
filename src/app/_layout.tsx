import '../../global.css';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Poppins_300Light,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { ScheherazadeNew_400Regular, ScheherazadeNew_500Medium } from '@expo-google-fonts/scheherazade-new';

import { useOnboarding } from '@/features/onboarding/useOnboarding';
import { AppProviders } from '@/providers/AppProviders';
import { useTheme } from '@/theme/ThemeProvider';

SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { scheme, colors } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="kible" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="konum" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="mushaf/[page]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="cuz/[juz]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="hadisler/liste" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="hadisler/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="hafizlik-ayarlar" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    LeagueSpartan_600SemiBold: require('../../assets/fonts/LeagueSpartan_600SemiBold.ttf'),
    Poppins_300Light,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    ScheherazadeNew_400Regular,
    Amiri_400Regular,
    Amiri_700Bold,
    ScheherazadeNew_500Medium,
  });
  const onboardingDone = useOnboarding((s) => s.done);
  const loadOnboarding = useOnboarding((s) => s.load);

  useEffect(() => {
    loadOnboarding();
  }, [loadOnboarding]);

  const ready = (fontsLoaded || !!fontError) && onboardingDone !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <AppProviders>
      <RootStack />
    </AppProviders>
  );
}
