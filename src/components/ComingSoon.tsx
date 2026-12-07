import { BISMILLAH, stretchedBismillah } from '@/features/quran/data';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, Eyebrow, ScreenTitle } from '@/components/ui';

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
        <ScreenTitle title={title} />
        <Card className="gap-2 p-5">
          <Eyebrow>{step.toLocaleUpperCase('tr-TR')}</Eyebrow>
          <Text className="font-sans text-[14px] leading-6 text-muted">{subtitle}</Text>
        </Card>
        <Card tone="panel" className="items-center gap-3 p-5">
          <Text className="text-center font-quran text-3xl leading-[72px] text-panel-accent">
            {stretchedBismillah(6, BISMILLAH)}
          </Text>
          <Text className="font-sans text-[12.5px] text-panel-muted">Tema ve yazı tipleri hazır</Text>
        </Card>
      </View>
    </SafeAreaView>
  );
}
