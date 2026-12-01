import { useEffect, useMemo } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackHeader, HadithRow } from '@/features/hadith/components';
import { byTopic, hadithById, KIRK_HADIS, type HadithItem } from '@/features/hadith/data';
import { useHadithStore } from '@/features/hadith/store';

/** Koleksiyon / konu / kaydedilenler listesi. ?c=kirk | ?c=kayitli | ?konu=Ahlâk */
export default function HadithList() {
  const { c, konu } = useLocalSearchParams<{ c?: string; konu?: string }>();
  const load = useHadithStore((s) => s.load);
  const saved = useHadithStore((s) => s.saved);
  useEffect(() => {
    load();
  }, [load]);

  const { title, subtitle, items, list } = useMemo(() => {
    if (konu) {
      const items = byTopic(konu);
      return { title: konu, subtitle: `${items.length} hadis`, items, list: `konu:${konu}` };
    }
    if (c === 'kayitli') {
      const items = saved.map(hadithById).filter((h): h is HadithItem => !!h);
      return { title: 'Kaydettiklerim', subtitle: `${items.length} hadis`, items, list: 'kayitli' };
    }
    return { title: 'Kırk Hadis', subtitle: 'İmam Nevevî', items: KIRK_HADIS, list: 'kirk' };
  }, [c, konu, saved]);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <BackHeader title={title} subtitle={subtitle} />
      <FlatList
        data={items}
        keyExtractor={(h) => h.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        ItemSeparatorComponent={() => <View className="ml-12 h-px bg-divider" />}
        renderItem={({ item }) => <HadithRow hadith={item} list={list} />}
        ListEmptyComponent={
          <Text className="py-12 text-center font-sans text-sm text-muted">
            {c === 'kayitli' ? 'Kaydettiğin hadisler burada görünür.' : 'Bu konuda hadis yok.'}
          </Text>
        }
      />
    </SafeAreaView>
  );
}
