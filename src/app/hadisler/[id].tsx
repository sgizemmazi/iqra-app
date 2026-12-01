import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui';
import { BackHeader, HadithActions } from '@/features/hadith/components';
import { byTopic, hadithById, KIRK_HADIS, type HadithItem } from '@/features/hadith/data';
import { useHadithStore } from '@/features/hadith/store';

/** Hadis ayrıntısı: Arapça, Türkçe, kaynak, konular; listede önceki/sonraki. */
export default function HadithDetail() {
  const { id, liste } = useLocalSearchParams<{ id: string; liste?: string }>();
  const saved = useHadithStore((s) => s.saved);
  const h = hadithById(id);

  const siblings = useMemo<HadithItem[]>(() => {
    if (!liste) return h?.collection === 'kirk' ? KIRK_HADIS : [];
    if (liste === 'kirk') return KIRK_HADIS;
    if (liste === 'kayitli') return saved.map(hadithById).filter((x): x is HadithItem => !!x);
    if (liste.startsWith('konu:')) return byTopic(liste.slice(5));
    return [];
  }, [liste, h, saved]);

  if (!h) {
    return (
      <SafeAreaView className="flex-1 bg-bg">
        <BackHeader title="Hadis bulunamadı" />
      </SafeAreaView>
    );
  }
  const i = siblings.findIndex((x) => x.id === h.id);
  const prev = i > 0 ? siblings[i - 1] : undefined;
  const next = i >= 0 && i < siblings.length - 1 ? siblings[i + 1] : undefined;
  const go = (x: HadithItem) => router.replace({ pathname: '/hadisler/[id]', params: liste ? { id: x.id, liste } : { id: x.id } });

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <BackHeader title={h.n ? `Kırk Hadis · ${h.n}` : 'Hadis'} subtitle={h.title} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 14 }}>
        <Card className="gap-3.5 p-[18px]">
          {h.arabic ? (
            <Text selectable className="font-naskh text-[22px] text-arabic" style={{ lineHeight: 46, textAlign: 'right', writingDirection: 'rtl' }}>
              {h.arabic}
            </Text>
          ) : null}
          <Text selectable className="font-sans text-[15px] leading-[26px] text-text">
            {h.text}
          </Text>
          <View className="gap-1">
            <Text className="font-sans text-[12px] tracking-wide text-muted">{h.source}</Text>
            {h.grade && h.grade !== 'sahih' ? <Text className="font-sans text-[11.5px] text-muted">Derece: {h.grade}</Text> : null}
          </View>
          <View className="flex-row flex-wrap gap-1.5">
            {h.topics.map((t) => (
              <Pressable
                key={t}
                onPress={() => router.push({ pathname: '/hadisler/liste', params: { konu: t } })}
                accessibilityRole="link"
                className="min-h-8 justify-center rounded-full bg-accent-soft px-3">
                <Text className="font-sans text-[11.5px] text-accent">{t}</Text>
              </Pressable>
            ))}
          </View>
          <HadithActions hadith={h} />
        </Card>

        {siblings.length > 1 && i >= 0 && (
          <View className="flex-row gap-2">
            <NavButton label="Önceki" item={prev} onPress={prev ? () => go(prev) : undefined} />
            <NavButton label="Sonraki" item={next} onPress={next ? () => go(next) : undefined} alignEnd />
          </View>
        )}
        {h.collection === 'kirk' && (
          <Text className="font-sans text-xs leading-5 text-muted">
            Arapça metin İmam Nevevî’nin el-Erbaʿûn’undan alınmıştır. Türkçe çeviri iQra içindir; yayından önce bir ilahiyatçının kontrolünden geçirilmelidir.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function NavButton({ label, item, onPress, alignEnd }: { label: string; item?: HadithItem; onPress?: () => void; alignEnd?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      className={`min-h-[56px] flex-1 justify-center rounded-card border border-hairline bg-surface px-3.5 py-2 active:opacity-70 ${onPress ? '' : 'opacity-40'} ${alignEnd ? 'items-end' : ''}`}>
      <Text className="font-sans text-[10.5px] tracking-label text-muted">{label.toLocaleUpperCase('tr')}</Text>
      <Text className="font-medium text-[13.5px] leading-[19px] text-text" numberOfLines={1}>
        {item ? (item.n ? `${item.n}. ${item.title}` : item.text) : '—'}
      </Text>
    </Pressable>
  );
}
