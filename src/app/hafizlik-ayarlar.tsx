import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Rule, SectionHeader } from '@/components/ui';
import type { Direction } from '@/features/hifz/plan';
import { useHifzStore } from '@/features/hifz/store';

/** Hafızlık ayarları: günlük ders miktarı, ezber sırası, sıfırlama. */
export default function HifzSettings() {
  const dailyNew = useHifzStore((s) => s.dailyNew);
  const direction = useHifzStore((s) => s.direction);
  const setDailyNew = useHifzStore((s) => s.setDailyNew);
  const setDirection = useHifzStore((s) => s.setDirection);
  const reset = useHifzStore((s) => s.reset);
  const [confirm, setConfirm] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-row items-center justify-between px-4 pb-2 pt-2">
        <Text className="font-light text-[26px] leading-[30px] tracking-display text-text">Hafızlık ayarları</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" className="min-h-11 justify-center px-2">
          <Text className="font-medium text-[14px] text-accent">Bitti</Text>
        </Pressable>
      </View>
      <View className="mx-4">
        <Rule />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 22 }}>
        <Section title="Günlük ders" note="Her gün ezberlenecek yeni sayfa sayısı.">
          <Options
            value={dailyNew}
            options={[1, 2, 3].map((n) => ({ id: n, label: `${n} sayfa` }))}
            onChange={setDailyNew}
          />
        </Section>
        <Section title="Ezber sırası" note="Sondan: 30. cüzden (Amme) başlayıp geriye doğru, cüz içinde sayfa sırasıyla.">
          <Options<Direction>
            value={direction}
            options={[
              { id: 'bastan', label: 'Baştan' },
              { id: 'sondan', label: 'Sondan' },
            ]}
            onChange={setDirection}
          />
        </Section>
        <Section title="İlerleme" note="Ezberlenen sayfalar ve günlük kayıtlar silinir.">
          <Pressable
            onPress={() => {
              if (confirm) {
                reset();
                setConfirm(false);
                router.back();
              } else setConfirm(true);
            }}
            accessibilityRole="button"
            className={`min-h-12 items-center justify-center rounded-card border px-4 active:opacity-80 ${confirm ? 'border-warning bg-warning' : 'border-hairline bg-surface'}`}>
            <Text className={`font-medium text-[14px] ${confirm ? 'text-white' : 'text-warning'}`}>
              {confirm ? 'Emin misin? Sıfırlamak için tekrar dokun' : 'İlerlemeyi sıfırla'}
            </Text>
          </Pressable>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <View className="gap-2.5">
      <SectionHeader title={title} />
      {children}
      <Text className="font-sans text-[11.5px] leading-[17px] text-muted">{note}</Text>
    </View>
  );
}

function Options<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" className="flex-row gap-1 rounded-card border border-hairline bg-bg p-1">
      {options.map((o) => (
        <Pressable
          key={String(o.id)}
          onPress={() => onChange(o.id)}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === o.id }}
          className={`min-h-11 flex-1 items-center justify-center rounded-md ${
            value === o.id ? 'bg-surface' : ''
          }`}>
          <Text className={`text-[13px] ${value === o.id ? 'font-medium text-text' : 'font-sans text-muted'}`}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
