import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, Text, View, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { useTabBarSpace } from '@/components/FloatingTabBar';
import { dailyDhikrs } from '@/content/dailyContent';
import { TARGETS, TESBIH_TARGET, TESBIHAT, targetOf, totalOf, useDhikrStore } from '@/features/dhikr/store';
import { useTheme } from '@/theme/ThemeProvider';

const BEADS = 33;
const native = Platform.OS !== 'web';

export default function ZikirScreen() {
  const { colors } = useTheme();
  const tabBarSpace = useTabBarSpace();
  const params = useLocalSearchParams<{ z?: string }>();
  const load = useDhikrStore((s) => s.load);
  const loaded = useDhikrStore((s) => s.loaded);
  const select = useDhikrStore((s) => s.select);
  const selected = useDhikrStore((s) => s.selected);
  const haptics = useDhikrStore((s) => s.haptics);
  const toggleHaptics = useDhikrStore((s) => s.toggleHaptics);
  const resetSelected = useDhikrStore((s) => s.resetSelected);
  const total = useDhikrStore((s) => totalOf(s));

  useEffect(() => {
    load();
  }, [load]);

  // Ana sayfadaki "Günün zikri" kartından gelen seçim
  useEffect(() => {
    if (loaded && params.z && dailyDhikrs.some((d) => d.id === params.z)) select(params.z);
  }, [loaded, params.z, select]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="flex-1 gap-3 pt-2" style={{ paddingBottom: tabBarSpace - 8 }}>
        <View className="flex-row items-center justify-between pl-4 pr-3">
          <View>
            <Text className="font-bold text-2xl text-text">Zikir</Text>
            <Text className="font-sans text-[13px] text-muted" style={{ fontVariant: ['tabular-nums'] }}>
              Bugün toplam {total}
            </Text>
          </View>
          <View className="flex-row gap-1">
            <Pressable
              onPress={toggleHaptics}
              accessibilityRole="switch"
              accessibilityState={{ checked: haptics }}
              accessibilityLabel="Titreşim"
              className={`h-11 w-11 items-center justify-center rounded-2xl border ${haptics ? 'border-accent bg-accent' : 'border-border bg-surface'}`}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={haptics ? colors['on-accent'] : colors.text} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M8 4h8v16H8z" />
                <Path d="M4 8v8M20 8v8" />
              </Svg>
            </Pressable>
            <Pressable
              onPress={resetSelected}
              accessibilityRole="button"
              accessibilityLabel="Seçili zikri sıfırla"
              className="h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface active:opacity-70">
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M4 12a8 8 0 1 0 2.5-5.8" />
                <Path d="M4 4v4h4" />
              </Svg>
            </Pressable>
          </View>
        </View>

        <Chips selected={selected} onSelect={select} />
        <Counter />
        {selected === 'tesbihat' ? <TesbihatSteps /> : <TargetPicker id={selected} />}
      </View>
    </SafeAreaView>
  );
}

const Chips = memo(function Chips({ selected, onSelect }: { selected: string; onSelect: (s: string) => void }) {
  const tesbih = useDhikrStore((s) => s.tesbih);
  const counts = useDhikrStore((s) => s.counts);
  const targets = useDhikrStore((s) => s.targets);
  const items = [
    { id: 'tesbihat', name: 'Tesbihat', status: `${tesbih[0] + tesbih[1] + tesbih[2]} / 99` },
    ...dailyDhikrs.map((d) => ({ id: d.id, name: d.name, status: `${counts[d.id] ?? 0} / ${targetOf(targets, d.id)}` })),
  ];
  // Seçili çip görünür alanda kalsın (ör. ana sayfadan gelen zikir)
  const ref = useRef<ScrollViewInstance>(null);
  const xs = useRef<Record<string, number>>({});
  useEffect(() => {
    const x = xs.current[selected];
    if (x !== undefined) ref.current?.scrollTo({ x: Math.max(0, x - 16), animated: true });
  }, [selected]);
  return (
    <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} style={{ flexGrow: 0 }}>
      {items.map((it) => {
        const on = it.id === selected;
        return (
          <Pressable
            key={it.id}
            onLayout={(e) => {
              xs.current[it.id] = e.nativeEvent.layout.x;
              if (it.id === selected && it.id !== 'tesbihat') ref.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - 16), animated: false });
            }}
            onPress={() => onSelect(it.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            className={`min-h-[52px] justify-center rounded-2xl border px-3.5 py-1.5 ${on ? 'border-accent bg-accent' : 'border-border bg-surface'}`}>
            <Text className={`font-semibold text-sm ${on ? 'text-on-accent' : 'text-text'}`}>{it.name}</Text>
            <Text className={`font-sans text-xs ${on ? 'text-on-accent/85' : 'text-muted'}`} style={{ fontVariant: ['tabular-nums'] }}>
              {it.status}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
});

/** Ortadaki büyük dokunma alanı: Arapça zikir, 33 boncuklu halka ve sayaç. */
function Counter() {
  const { colors, scheme } = useTheme();
  const selected = useDhikrStore((s) => s.selected);
  const step = useDhikrStore((s) => s.step);
  const tesbih = useDhikrStore((s) => s.tesbih);
  const count = useDhikrStore((s) => (s.selected === 'tesbihat' ? 0 : (s.counts[s.selected] ?? 0)));
  const targets = useDhikrStore((s) => s.targets);
  const haptics = useDhikrStore((s) => s.haptics);
  const tap = useDhikrStore((s) => s.tap);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const scale = useRef(new Animated.Value(1)).current;

  const isTes = selected === 'tesbihat';
  const dhikr = dailyDhikrs.find((d) => d.id === selected);
  const target = isTes ? TESBIH_TARGET : targetOf(targets, selected);
  const n = isTes ? tesbih[step]! : count % target;
  const rounds = isTes ? 0 : Math.floor(count / target);
  const name = isTes ? TESBIHAT[step]!.name : dhikr?.name ?? '';
  const arabic = isTes ? TESBIHAT[step]!.arabic : dhikr?.arabic ?? '';
  const allDone = isTes && tesbih.every((t) => t >= TESBIH_TARGET);

  const onPress = useCallback(() => {
    const kind = tap(new Date());
    if (kind !== 'none') {
      scale.setValue(0.985);
      Animated.spring(scale, { toValue: 1, useNativeDriver: native, speed: 40, bounciness: 6 }).start();
    }
    if (!haptics) return;
    if (kind === 'tick') Haptics.selectionAsync().catch(() => undefined);
    else if (kind === 'step') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    else if (kind === 'goal') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  }, [tap, haptics, scale]);

  const ring = Math.max(160, Math.min(box.w - 40, box.h - 150, 300));

  return (
    <Animated.View style={{ flex: 1, marginHorizontal: 16, transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onLayout={(e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        accessibilityRole="button"
        accessibilityLabel={`${name} say, şu an ${n} / ${target}`}
        accessibilityHint="Saymak için dokun"
        className="flex-1 items-center justify-center gap-2 rounded-[32px] bg-surface"
        style={{ shadowColor: scheme === 'dark' ? '#000' : '#28370F', shadowOpacity: scheme === 'dark' ? 0.4 : 0.1, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 3 }}>
        <Text className="text-center font-quran text-[28px] text-arabic" style={{ lineHeight: 52, writingDirection: 'rtl' }}>
          {arabic}
        </Text>
        {box.w > 0 && (
          <View style={{ width: ring, height: ring }} className="items-center justify-center">
            <Beads size={ring} filled={allDone ? BEADS : Math.floor((n / target) * BEADS + 1e-9)} colors={colors} scheme={scheme} />
            <Text className="font-bold text-text" style={{ fontSize: Math.round(ring * 0.27), lineHeight: Math.round(ring * 0.31), fontVariant: ['tabular-nums'] }}>
              {allDone ? 99 : n}
            </Text>
            <Text className="font-semibold text-[15px] text-text">{allDone ? 'Tesbihat tamamlandı' : name}</Text>
            <Text className="font-sans text-[13px] text-muted">
              / {allDone ? 99 : target}
              {rounds > 0 ? ` · ${rounds} tur` : ''}
            </Text>
          </View>
        )}
        <Text className="font-sans text-[13px] text-muted">Kartın herhangi bir yerine dokun</Text>
      </Pressable>
    </Animated.View>
  );
}

/** 33 boncuklu tesbih halkası; sıradaki boncuk halkalı. */
const Beads = memo(function Beads({
  size,
  filled,
  colors,
  scheme,
}: {
  size: number;
  filled: number;
  colors: Record<string, string>;
  scheme: 'light' | 'dark';
}) {
  const r = size * 0.027;
  const R = size / 2 - r * 2.2;
  const pts = useMemo(
    () =>
      Array.from({ length: BEADS }, (_, i) => {
        const a = (2 * Math.PI * (i + 0.5)) / BEADS;
        return { x: size / 2 + R * Math.sin(a), y: size / 2 - R * Math.cos(a) };
      }),
    [size, R],
  );
  const [g0, g1, g2] = scheme === 'dark' ? ['#FFF8E6', '#E2D3A8', '#A8925C'] : ['#B9CF8E', '#6E8F45', '#3C5626'];
  return (
    <Svg width={size} height={size} style={{ position: 'absolute' }}>
      <Defs>
        <RadialGradient id="bead" cx="35%" cy="30%" r="70%">
          <Stop offset="0" stopColor={g0} />
          <Stop offset="0.55" stopColor={g1} />
          <Stop offset="1" stopColor={g2} />
        </RadialGradient>
      </Defs>
      {pts.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={r} fill={i < filled ? 'url(#bead)' : colors.empty} />
      ))}
      {filled < BEADS && <Circle cx={pts[filled]!.x} cy={pts[filled]!.y} r={r + 3.5} fill="none" stroke={colors.accent} strokeWidth={2} />}
    </Svg>
  );
});

function TesbihatSteps() {
  const tesbih = useDhikrStore((s) => s.tesbih);
  const step = useDhikrStore((s) => s.step);
  const setStep = useDhikrStore((s) => s.setStep);
  return (
    <View accessibilityRole="tablist" className="flex-row gap-2 px-4">
      {TESBIHAT.map((t, i) => {
        const active = i === step;
        const done = tesbih[i]! >= TESBIH_TARGET;
        return (
          <Pressable
            key={t.name}
            onPress={() => setStep(i)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${t.name} ${tesbih[i]} / 33`}
            className={`min-h-[52px] flex-1 justify-center rounded-2xl px-2.5 py-1.5 ${
              active ? 'border-2 border-accent bg-surface' : done ? 'border border-accent bg-accent-soft' : 'border border-border'
            }`}>
            <Text className={`font-semibold text-[13px] ${active || done ? 'text-text' : 'text-muted'}`} numberOfLines={1}>
              {t.name}
            </Text>
            <Text className={`font-sans text-xs ${done ? 'text-accent-strong' : 'text-muted'}`} style={{ fontVariant: ['tabular-nums'] }}>
              {tesbih[i]} / 33
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TargetPicker({ id }: { id: string }) {
  const targets = useDhikrStore((s) => s.targets);
  const setTarget = useDhikrStore((s) => s.setTarget);
  const current = targetOf(targets, id);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Hedef" className="flex-row gap-2 px-4">
      {TARGETS.map((t) => {
        const on = t === current;
        return (
          <Pressable
            key={t}
            onPress={() => setTarget(id, t)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            className={`min-h-11 flex-1 items-center justify-center rounded-2xl border ${on ? 'border-accent bg-accent' : 'border-border bg-surface'}`}>
            <Text className={`font-semibold text-[15px] ${on ? 'text-on-accent' : 'text-text'}`}>{t}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
