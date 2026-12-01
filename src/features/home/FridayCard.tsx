import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { create } from 'zustand';

import { Eyebrow } from '@/components/ui';
import { formatClock } from '@/features/prayer/format';
import { openPage } from '@/features/quran/navigation';
import { useTheme } from '@/theme/ThemeProvider';

import { dayKey } from './prayerLog';

const TASKS = [
  { id: 'gusul', title: 'Gusül abdesti ve güzel koku', sub: 'Cuma namazından önce' },
  { id: 'kehf', title: 'Kehf Sûresi’ni oku', sub: '110 ayet · Sayfa 293' },
  { id: 'salavat', title: 'Salavât getir', sub: 'Zikirmatik ile say' },
] as const;

const KEY = 'iqra:friday-tasks';
/** Kehf Sûresi'nin başladığı mushaf sayfası */
const KEHF_PAGE = 293;

/** Cuma görevleri: yalnızca o Cuma'ya ait (gün anahtarıyla saklanır). */
const useFridayTasks = create<{
  day: string | null;
  done: string[];
  load: (day: string) => Promise<void>;
  toggle: (id: string) => void;
}>((set, get) => ({
  day: null,
  done: [],
  load: async (day) => {
    if (get().day === day) return;
    const raw = await AsyncStorage.getItem(KEY).catch(() => null);
    let done: string[] = [];
    try {
      const saved = raw ? (JSON.parse(raw) as { day: string; done: string[] }) : null;
      if (saved?.day === day) done = saved.done;
    } catch {
      // bozuk kayıt
    }
    set({ day, done });
  },
  toggle: (id) => {
    const { day, done } = get();
    if (!day) return;
    const next = done.includes(id) ? done.filter((d) => d !== id) : [...done, id];
    set({ done: next });
    AsyncStorage.setItem(KEY, JSON.stringify({ day, done: next })).catch(() => undefined);
  },
}));

/** Cuma günleri "Bugün için"in en üstünde. */
export function FridayCard({ date, noon }: { date: Date; noon: Date }) {
  const { colors } = useTheme();
  const key = dayKey(date);
  const done = useFridayTasks((s) => s.done);
  const load = useFridayTasks((s) => s.load);
  const toggle = useFridayTasks((s) => s.toggle);

  useEffect(() => {
    load(key);
  }, [key, load]);

  return (
    <View accessibilityLabel="Cuma" className="overflow-hidden rounded-card bg-panel">
      <View className="gap-1 px-4 pb-4 pt-4">
        <Svg width={130} height={80} viewBox="0 0 130 80" style={{ position: 'absolute', right: 0, bottom: 0, opacity: 0.14 }}>
          <Path d="M30 80V52h70v28z M38 52a27 27 0 0 1 54 0z M14 80V18l3-12 3 12v62z M110 80V18l3-12 3 12v62z" fill={colors['on-panel']} />
        </Svg>
        <Eyebrow onPanel>CUMA</Eyebrow>
        <Text className="font-light text-[26px] leading-8 tracking-display text-on-panel">Hayırlı Cumalar</Text>
        <Text className="font-sans text-[12.5px] text-panel-muted">
          Cuma namazı öğle vaktinde: <Text className="font-medium text-on-panel">{formatClock(noon)}</Text>
        </Text>
      </View>

      <View className="border-t border-on-panel/15 px-2 pb-2.5 pt-1">
        {TASKS.map((t) => {
          const isDone = done.includes(t.id);
          return (
            <Pressable
              key={t.id}
              onPress={() => {
                Haptics.selectionAsync().catch(() => undefined);
                toggle(t.id);
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
              accessibilityLabel={t.title}
              className="min-h-12 flex-row items-center gap-3 px-2">
              <View
                className={`h-[22px] w-[22px] items-center justify-center rounded-md ${isDone ? 'bg-panel-accent' : 'border border-on-panel/45'}`}>
                {isDone && (
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={colors.panel} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M5 12.5l4.5 4.5L19 7.5" />
                  </Svg>
                )}
              </View>
              <View className="flex-1">
                <Text className={`text-[13.5px] ${isDone ? 'font-sans text-panel-muted line-through' : 'font-medium text-on-panel'}`}>{t.title}</Text>
                <Text className="font-sans text-[11px] text-panel-muted">{t.sub}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={() => openPage(KEHF_PAGE)}
        accessibilityRole="link"
        className="mx-4 mb-4 min-h-[44px] flex-row items-center justify-center gap-2 rounded-card bg-on-panel active:opacity-85">
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.panel} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M3 5.5C5.5 4.5 8.5 4.5 12 6c3.5-1.5 6.5-1.5 9-.5v13c-2.5-1-5.5-1-9 .5-3.5-1.5-6.5-1.5-9-.5z" />
          <Path d="M12 6v13.5" />
        </Svg>
        <Text className="font-medium text-[13px] text-panel">Kehf Sûresi’ni aç</Text>
      </Pressable>
    </View>
  );
}
