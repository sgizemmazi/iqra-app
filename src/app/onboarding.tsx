import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Rule, Mark } from '@/components/ui';
import { useOnboarding } from '@/features/onboarding/useOnboarding';
import { useTheme } from '@/theme/ThemeProvider';

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const complete = useOnboarding((s) => s.complete);

  const start = async () => {
    await complete();
    router.replace('/');
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 justify-between px-6 py-12">
        <View>
          <View className="flex-row items-center gap-2.5">
            <Mark color={colors.accent} size={10} />
            <Text className="font-medium text-[12px] tracking-label text-accent">IQRA</Text>
            <View className="h-px flex-1 bg-hairline" />
          </View>
          <Text className="mt-8 font-light text-[34px] leading-[42px] tracking-display text-text">
            Günlük manevi yolculuğuna hoş geldin.
          </Text>
          <Text className="mt-5 font-sans text-[15px] leading-6 text-muted">
            Namaz vakitlerini takip et, Kur’an oku, zikirlerini tamamla ve kendine sakin bir alan aç.
          </Text>
          <View className="mt-10">
            <Rule />
          </View>
          <Text className="mt-6 text-center font-quran text-3xl leading-[72px] text-arabic">
            ٱقْرَأْ بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ
          </Text>
          <Text className="text-center font-sans text-[11.5px] tracking-wide text-muted">Alak Sûresi, 1</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Uygulamaya başla"
          className="min-h-12 items-center justify-center rounded-card bg-accent px-5 py-4 active:opacity-80"
          onPress={start}>
          <Text className="font-medium text-[15px] tracking-wide text-on-accent">Başla</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
