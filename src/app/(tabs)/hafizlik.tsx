import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTabBarSpace } from '@/components/FloatingTabBar';
import { Card, Eyebrow, ScreenTitle, SectionHeader } from '@/components/ui';
import { dayKey } from '@/features/home/prayerLog';
import { useNow } from '@/features/prayer/useNow';
import { JUZ_COUNT, PAGE_COUNT } from '@/features/quran/data';
import { openPage } from '@/features/quran/navigation';
import {
  completedJuz,
  hifzStreak,
  juzOfPage,
  juzStatus,
  nextLesson,
  pageLabel,
  pagesText,
  todaysReview,
  type JuzStatus,
} from '@/features/hifz/plan';
import { useHifzStore } from '@/features/hifz/store';
import { useTheme } from '@/theme/ThemeProvider';

/** Cüz haritasında "devam ediyor" rengi: her iki temada aynı buz mavisi */
const DEVAM_BG = '#9EC2F5';
const DEVAM_TEXT = '#0E2244';

export default function HafizlikScreen() {
  const { colors } = useTheme();
  const tabBarSpace = useTabBarSpace();
  const now = useNow(60_000);
  const load = useHifzStore((s) => s.load);
  const memorizedArr = useHifzStore((s) => s.memorized);
  const direction = useHifzStore((s) => s.direction);

  useEffect(() => {
    load();
  }, [load]);

  const memorized = useMemo(() => new Set(memorizedArr), [memorizedArr]);
  const statuses = useMemo(() => Array.from({ length: JUZ_COUNT }, (_, i) => juzStatus(i + 1, memorized)), [memorized]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: tabBarSpace, gap: 18 }}>
        <ScreenTitle
          title="Hafızlık"
          art="arch"
          subtitle="Kişisel ezber ve tekrar takibi"
          right={
            <Pressable
              onPress={() => router.push('/hafizlik-ayarlar')}
              accessibilityRole="button"
              accessibilityLabel="Hafızlık ayarları"
              className="h-10 w-10 items-center justify-center rounded-card border border-hairline bg-surface active:bg-accent-soft">
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.8} strokeLinecap="round">
                <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
                <Circle cx={16} cy={7} r={2} />
                <Circle cx={10} cy={17} r={2} />
              </Svg>
            </Pressable>
          }
        />

        <ProgressPanel memorized={memorized} statuses={statuses} now={now} direction={direction} />
        <TodayPlan memorized={memorized} now={now} />
        <JuzMap statuses={statuses} />

        <View className="min-h-[52px] flex-row items-center justify-center gap-2.5 rounded-card border border-dashed border-border px-4" accessibilityRole="text">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round">
            <Path d="M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z" />
            <Path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </Svg>
          <Text className="font-sans text-[13px] tracking-wide text-muted">Sesli dinletme · yakında</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProgressPanel({
  memorized,
  statuses,
  now,
  direction,
}: {
  memorized: Set<number>;
  statuses: JuzStatus[];
  now: Date;
  direction: 'bastan' | 'sondan';
}) {
  const { colors } = useTheme();
  const log = useHifzStore((s) => s.log);
  const count = memorized.size;
  const pct = count / PAGE_COUNT;
  const done = statuses.filter((s) => s === 'ezber').length;
  const next = nextLesson(memorized, 1, direction)[0];
  const streak = hifzStreak(log, now);
  const R = 38;
  const C = 2 * Math.PI * R;

  return (
    <Card
      tone="panel"
      accessibilityLabel={`Genel ilerleme yüzde ${Math.round(pct * 100)}, ${count} / ${PAGE_COUNT} sayfa, ${done} cüz tamamlandı`}
      className="flex-row items-center gap-4 overflow-hidden p-[18px]">
      <Svg width={140} height={140} viewBox="0 0 140 140" style={{ position: 'absolute', right: -30, top: -30, opacity: 0.08 }}>
        <Path d="M70 0 L84 56 L140 70 L84 84 L70 140 L56 84 L0 70 L56 56 Z" fill={colors['on-panel']} />
      </Svg>
      <View style={{ width: 88, height: 88 }} className="items-center justify-center">
        <Svg width={88} height={88} viewBox="0 0 88 88" style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={44} cy={44} r={R} fill="none" stroke={colors['on-panel']} strokeOpacity={0.2} strokeWidth={8} />
          {count > 0 && (
            <Circle
              cx={44}
              cy={44}
              r={R}
              fill="none"
              stroke={colors['panel-accent']}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={`${C} ${C}`}
              strokeDashoffset={C * (1 - Math.max(0.02, pct))}
            />
          )}
        </Svg>
        <Text className="font-light text-[19px] text-on-panel" style={{ fontVariant: ['tabular-nums'] }}>
          %{Math.round(pct * 100)}
        </Text>
      </View>
      <View className="flex-1 gap-1.5">
        <Eyebrow onPanel>GENEL İLERLEME</Eyebrow>
        <Text className="font-light text-[24px] leading-7 tracking-display text-on-panel" style={{ fontVariant: ['tabular-nums'] }}>
          {count} / {PAGE_COUNT} sayfa
        </Text>
        <Text className="font-sans text-[12.5px] text-panel-muted">
          {count === 0 ? 'Bugün ilk dersinle başla' : [done > 0 ? `${done} cüz tamamlandı` : null, next ? `${juzOfPage(next)}. cüzde` : null].filter(Boolean).join(' · ')}
        </Text>
        {streak > 0 && (
          <View className="flex-row items-center gap-1.5">
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors['panel-accent']} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z" />
            </Svg>
            <Text className="font-sans text-[12px] text-panel-accent">{streak} gündür aralıksız</Text>
          </View>
        )}
      </View>
    </Card>
  );
}

type PlanItem = {
  id: 'ders' | 'tekrar' | 'dinlet';
  tag: string;
  title: string;
  subtitle: string;
  done: boolean;
  page: number | null;
  onToggle: (() => void) | null;
};

function TodayPlan({ memorized, now }: { memorized: Set<number>; now: Date }) {
  const { scheme } = useTheme();
  const log = useHifzStore((s) => s.log);
  const dailyNew = useHifzStore((s) => s.dailyNew);
  const direction = useHifzStore((s) => s.direction);
  const toggleLesson = useHifzStore((s) => s.toggleLesson);
  const toggleReview = useHifzStore((s) => s.toggleReview);
  const toggleListen = useHifzStore((s) => s.toggleListen);

  const today = log[dayKey(now)] ?? {};
  const yesterday = log[dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))] ?? {};

  const items = useMemo<PlanItem[]>(() => {
    const lessonDone = (today.ders?.length ?? 0) > 0;
    const lesson = lessonDone ? today.ders! : nextLesson(memorized, dailyNew, direction);
    const review = todaysReview(memorized, direction, log, now);
    const listenPages = yesterday.ders?.length ? yesterday.ders : lessonDone ? today.ders! : [];

    const out: PlanItem[] = [];
    if (lesson.length) {
      const first = lesson[0]!;
      out.push({
        id: 'ders',
        tag: 'Ders',
        title: pageLabel(first) + (lesson.length > 1 ? ` (+${lesson.length - 1})` : ''),
        subtitle: lessonDone ? `Ezberlendi · sayfa ${pagesText(lesson)}` : `Yeni ezber · ${juzOfPage(first)}. cüz`,
        done: lessonDone,
        page: first,
        onToggle: () => toggleLesson(now, lesson),
      });
    } else {
      out.push({ id: 'ders', tag: 'Ders', title: 'Hatim tamam, mâşallah', subtitle: 'Bütün sayfalar ezberlendi', done: true, page: null, onToggle: null });
    }
    if (review) {
      out.push(
        'list' in review
          ? {
              id: 'tekrar',
              tag: 'Tekrar',
              title: 'Son ezberleri tekrar et',
              subtitle: `Sayfa ${pagesText(review.list)} · cüz bitince müraacat başlar`,
              done: today.tekrar !== undefined,
              page: review.list[0] ?? null,
              onToggle: () => toggleReview(now, 0),
            }
          : {
              id: 'tekrar',
              tag: 'Tekrar',
              title: `${review.juz}. cüz müraacatı`,
              subtitle: `${review.pages[1] - review.pages[0] + 1} sayfa · ${completedJuz(memorized, direction).length} cüzlük tekrar sırası`,
              done: today.tekrar !== undefined,
              page: review.pages[0],
              onToggle: () => toggleReview(now, review.juz),
            },
      );
    }
    if (listenPages.length) {
      out.push({
        id: 'dinlet',
        tag: 'Dinlet',
        title: yesterday.ders?.length ? 'Dünkü dersi dinlet' : 'Bugünkü dersi dinlet',
        subtitle: `Sayfa ${pagesText(listenPages)} · ezbere oku, birine dinlet`,
        done: !!today.dinlet,
        page: listenPages[0]!,
        onToggle: () => toggleListen(now),
      });
    }
    return out;
  }, [today, yesterday, memorized, dailyNew, direction, log, now, toggleLesson, toggleReview, toggleListen]);

  const tones: Record<PlanItem['id'], [string, string]> =
    scheme === 'dark'
      ? { ders: ['#9EC2F5', 'rgba(158,194,245,0.14)'], tekrar: ['#A7B8D6', 'rgba(167,184,214,0.14)'], dinlet: ['#9FBDBA', 'rgba(159,189,186,0.14)'] }
      : { ders: ['#1B3A6B', '#E8EEF8'], tekrar: ['#4A5878', '#EEF0F4'], dinlet: ['#3F5F63', '#E6EEEE'] };

  return (
    <View className="gap-2.5">
      <SectionHeader title="Bugünkü plan" />
      {items.map((it) => (
        <PlanRow key={it.id} item={it} tone={tones[it.id]} />
      ))}
    </View>
  );
}

function PlanRow({ item, tone }: { item: PlanItem; tone: [string, string] }) {
  const { colors } = useTheme();
  return (
    <View className="min-h-[64px] flex-row items-center gap-3 rounded-card border border-hairline bg-surface py-2 pl-3.5 pr-2">
      <Pressable
        onPress={item.page ? () => openPage(item.page!) : undefined}
        disabled={!item.page}
        accessibilityRole="link"
        accessibilityLabel={`${item.tag}: ${item.title}, ${item.subtitle}. Mushafta aç`}
        className="flex-1 flex-row items-center gap-3 active:opacity-70">
        <View className="w-14 items-center rounded-md py-1.5" style={{ backgroundColor: tone[1] }}>
          <Text className="font-medium text-[10.5px] tracking-label" style={{ color: tone[0] }}>
            {item.tag.toLocaleUpperCase('tr')}
          </Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text className={`text-[14.5px] ${item.done ? 'font-sans text-muted line-through' : 'font-medium text-text'}`} numberOfLines={1}>
            {item.title}
          </Text>
          <Text className="font-sans text-[11.5px] leading-[16px] text-muted" numberOfLines={2}>
            {item.subtitle}
          </Text>
        </View>
      </Pressable>
      {item.onToggle && (
        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => undefined);
            item.onToggle!();
          }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.done }}
          accessibilityLabel={`${item.tag} ${item.done ? 'tamamlandı' : 'tamamlanmadı'}`}
          className="h-11 w-11 items-center justify-center">
          <View
            className={`h-[24px] w-[24px] items-center justify-center rounded-md ${item.done ? 'bg-accent' : 'border border-border'}`}>
            {item.done && (
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors['on-accent']} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M5 12l5 5 9-10" />
              </Svg>
            )}
          </View>
        </Pressable>
      )}
    </View>
  );
}

function JuzMap({ statuses }: { statuses: JuzStatus[] }) {
  const rows = [0, 1, 2].map((r) => statuses.slice(r * 10, r * 10 + 10));
  return (
    <View className="gap-2.5">
      <SectionHeader
        title="Cüz haritası"
        right={
          <View className="flex-row gap-2.5">
            <Legend className="bg-accent" label="Ezber" />
            <Legend style={{ backgroundColor: DEVAM_BG }} label="Devam" />
            <Legend className="bg-empty" label="Başlanmadı" />
          </View>
        }
      />
      {rows.map((row, r) => (
        <View key={r} className="flex-row gap-[5px]">
          {row.map((st, i) => {
            const no = r * 10 + i + 1;
            return (
              <Pressable
                key={no}
                onPress={() => router.push({ pathname: '/cuz/[juz]', params: { juz: String(no) } })}
                accessibilityRole="button"
                accessibilityLabel={`${no}. cüz: ${st === 'ezber' ? 'ezberlendi' : st === 'devam' ? 'devam ediyor' : 'başlanmadı'}`}
                className={`h-9 flex-1 items-center justify-center rounded-md active:opacity-70 ${
                  st === 'ezber' ? 'bg-accent' : st === 'yok' ? 'border border-hairline bg-empty' : ''
                }`}
                style={st === 'devam' ? { backgroundColor: DEVAM_BG } : undefined}>
                <Text
                  className={`font-medium text-[12.5px] ${st === 'ezber' ? 'text-on-accent' : st === 'yok' ? 'text-muted' : ''}`}
                  style={st === 'devam' ? { color: DEVAM_TEXT } : undefined}>
                  {no}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function Legend({ label, className, style }: { label: string; className?: string; style?: object }) {
  return (
    <View className="flex-row items-center gap-1">
      <View className={`h-2 w-2 rounded-full ${className ?? ''}`} style={style} />
      <Text className="font-sans text-[10.5px] text-muted">{label}</Text>
    </View>
  );
}
