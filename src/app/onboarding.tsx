import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useOnboarding } from '@/features/onboarding/useOnboarding';

export default function OnboardingScreen() {
  const complete = useOnboarding((s) => s.complete);

  const start = async () => {
    await complete();
    router.replace('/');
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 justify-between px-6 py-12">
        <View>
          <Text className="font-semibold text-sm tracking-widest text-accent">IQRA</Text>
          <Text className="mt-8 font-bold text-4xl leading-tight text-text">
            Günlük manevi yolculuğuna hoş geldin.
          </Text>
          <Text className="mt-5 font-sans text-lg leading-7 text-muted">
            Namaz vakitlerini takip et, Kur’an oku, zikirlerini tamamla ve kendine sakin bir alan aç.
          </Text>
          <Text className="mt-10 text-center font-quran text-3xl leading-[72px] text-arabic">
            ٱقْرَأْ بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ
          </Text>
          <Text className="text-center font-sans text-sm text-muted">Alak Sûresi, 1</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Uygulamaya başla"
          className="min-h-12 items-center justify-center rounded-2xl bg-accent px-5 py-4 active:opacity-80"
          onPress={start}>
          <Text className="font-semibold text-base text-on-accent">Başla</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
