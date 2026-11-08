import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  title: string;
  subtitle: string;
  /** Sayfanın tasarımdaki karşılığı, geliştirme sırasında yol göstersin diye */
  step: string;
};

/** Sayfa yazılana kadar her sekmede gösterilen geçici ekran. */
export function ComingSoon({ title, subtitle, step }: Props) {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="flex-1 gap-4 px-4 pt-4">
        <Text className="font-bold text-2xl text-text">{title}</Text>
        <View className="gap-2 rounded-card border border-border bg-surface p-5">
          <Text className="font-semibold text-xs tracking-widest text-label">{step.toLocaleUpperCase('tr-TR')}</Text>
          <Text className="font-sans text-base leading-6 text-muted">{subtitle}</Text>
        </View>
        <View className="items-center gap-3 rounded-card bg-panel p-5">
          <Text className="font-quran text-3xl leading-[72px] text-panel-accent">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </Text>
          <Text className="font-medium text-sm text-panel-muted">Tema ve yazı tipleri hazır</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
