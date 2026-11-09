import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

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
        <Text className="font-bold text-xl text-text">Hafızlık ayarları</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" className="min-h-11 justify-center px-2">
          <Text className="font-semibold text-base text-accent">Bitti</Text>
        </Pressable>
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
            className={`min-h-12 items-center justify-center rounded-2xl border px-4 active:opacity-80 ${confirm ? 'border-warning bg-warning' : 'border-border bg-surface'}`}>
            <Text className={`font-semibold text-[15px] ${confirm ? 'text-white' : 'text-warning'}`}>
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
    <View className="gap-2">
      <Text className="font-semibold text-[17px] text-text">{title}</Text>
      {children}
      <Text className="font-sans text-[13px] text-muted">{note}</Text>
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
    <View accessibilityRole="radiogroup" className="flex-row gap-1 rounded-2xl bg-divider p-1">
      {options.map((o) => (
        <Pressable
          key={String(o.id)}
          onPress={() => onChange(o.id)}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === o.id }}
          className={`min-h-11 flex-1 items-center justify-center rounded-xl ${value === o.id ? 'bg-surface' : ''}`}>
          <Text className={`text-sm ${value === o.id ? 'font-semibold text-text' : 'font-medium text-muted'}`}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
