import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { create } from 'zustand';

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
    <View accessibilityLabel="Cuma" className="overflow-hidden rounded-[22px] bg-panel">
      <View className="gap-1 px-4 pb-3.5 pt-4">
        <Svg width={130} height={80} viewBox="0 0 130 80" style={{ position: 'absolute', right: 0, bottom: 0, opacity: 0.14 }}>
          <Path d="M30 80V52h70v28z M38 52a27 27 0 0 1 54 0z M14 80V18l3-12 3 12v62z M110 80V18l3-12 3 12v62z" fill={colors['on-panel']} />
        </Svg>
        <Text className="font-semibold text-[11px] tracking-widest text-panel-accent">CUMA</Text>
        <Text className="font-bold text-[22px] text-on-panel">Hayırlı Cumalar</Text>
        <Text className="font-sans text-[13px] text-panel-muted">
          Cuma namazı öğle vaktinde: <Text className="font-semibold text-on-panel">{formatClock(noon)}</Text>
        </Text>
      </View>

      <View className="bg-on-panel/5 px-2 pb-2.5 pt-1">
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
                className={`h-6 w-6 items-center justify-center rounded-lg ${isDone ? 'bg-panel-accent' : 'border-2 border-on-panel/50'}`}>
                {isDone && (
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={colors.panel} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M5 12.5l4.5 4.5L19 7.5" />
                  </Svg>
                )}
              </View>
              <View className="flex-1">
                <Text className={`font-semibold text-sm ${isDone ? 'text-panel-muted line-through' : 'text-on-panel'}`}>{t.title}</Text>
                <Text className="font-sans text-xs text-panel-muted">{t.sub}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={() => openPage(KEHF_PAGE)}
        accessibilityRole="link"
        className="mx-4 mb-4 min-h-[46px] flex-row items-center justify-center gap-2 rounded-[14px] bg-on-panel active:opacity-85">
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.panel} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M3 5.5C5.5 4.5 8.5 4.5 12 6c3.5-1.5 6.5-1.5 9-.5v13c-2.5-1-5.5-1-9 .5-3.5-1.5-6.5-1.5-9-.5z" />
          <Path d="M12 6v13.5" />
        </Svg>
        <Text className="font-semibold text-sm text-panel">Kehf Sûresi’ni aç</Text>
      </Pressable>
    </View>
  );
}
