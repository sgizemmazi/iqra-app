import { Roller } from '@/features/dhikr/Roller';
import { BrandLogo } from '@/components/BrandLogo';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, useWindowDimensions, Platform, Pressable, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useTabBarSpace } from '@/components/FloatingTabBar';
import { dailyDhikrs } from '@/content/dailyContent';
import { TARGETS, TESBIH_TARGET, TESBIHAT, targetOf, totalOf, useDhikrStore } from '@/features/dhikr/store';
import { useTheme } from '@/theme/ThemeProvider';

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

  const [pickerOpen, setPickerOpen] = useState(false);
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
      <View style={{ flex: 1, paddingBottom: tabBarSpace }}>
        <View className="px-4">
          <View className="flex-row items-center justify-between gap-2 py-2"><View className="min-w-0 flex-1"><BrandLogo color={colors.text} /><Text className="text-xs text-muted">Bugün {total} zikir</Text></View>
              <View className="flex-row gap-2">
                <Pressable
                  onPress={toggleHaptics}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: haptics }}
                  accessibilityLabel="Titreşim"
                  className={`h-10 w-10 items-center justify-center rounded-card border ${
                    haptics ? 'border-accent bg-accent' : 'border-hairline bg-surface'
                  }`}>
                  <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={haptics ? colors['on-accent'] : colors.text} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M8 4h8v16H8z" />
                    <Path d="M4 8v8M20 8v8" />
                  </Svg>
                </Pressable>
                <Pressable
                  onPress={resetSelected}
                  accessibilityRole="button"
                  accessibilityLabel="Seçili zikri sıfırla"
                  className="h-10 w-10 items-center justify-center rounded-card border border-hairline bg-surface active:bg-accent-soft">
                  <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M4 12a8 8 0 1 0 2.5-5.8" />
                    <Path d="M4 4v4h4" />
                  </Svg>
                </Pressable>
              </View>
          </View>
        </View>

        <Counter openPicker={() => setPickerOpen(true)} />
      </View>
      <Modal transparent visible={pickerOpen} animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <Pressable className="flex-1" accessibilityLabel="Kapat" onPress={() => setPickerOpen(false)} />
          <SafeAreaView edges={['bottom']} className="gap-4 rounded-t-3xl bg-bg py-5">
            <View className="flex-row items-center justify-between px-4">
              <Text className="font-semibold text-lg text-text">Zikir seçimi</Text>
              <Pressable hitSlop={10} onPress={() => setPickerOpen(false)} accessibilityRole="button">
                <Text className="font-medium text-accent">Tamam</Text>
              </Pressable>
            </View>
            <Chips selected={selected} onSelect={select} />
            <Text className="px-4 font-medium text-sm text-muted">{selected === 'tesbihat' ? 'Tesbihat adımları' : 'Tur hedefi'}</Text>
            {selected === 'tesbihat' ? <TesbihatSteps /> : <TargetPicker id={selected} />}
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const Chips = memo(function Chips({ selected, onSelect }: { selected: string; onSelect: (s: string) => void }) {
  const tesbih = useDhikrStore((s) => s.tesbih);
  const counts = useDhikrStore((s) => s.counts);
  const targets = useDhikrStore((s) => s.targets);
  const { width } = useWindowDimensions();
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
            style={{ maxWidth: width - 32 }}
            onLayout={(e) => {
              xs.current[it.id] = e.nativeEvent.layout.x;
              if (it.id === selected && it.id !== 'tesbihat') ref.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - 16), animated: false });
            }}
            onPress={() => onSelect(it.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            className={`min-h-[50px] justify-center rounded-card border px-3.5 py-1.5 ${
              on ? 'border-accent bg-accent' : 'border-hairline bg-surface'
            }`}>
            <Text className={`font-medium text-[13px] ${on ? 'text-on-accent' : 'text-text'}`}>{it.name}</Text>
            <Text className={`font-sans text-[11px] ${on ? 'text-on-accent/80' : 'text-muted'}`} style={{ fontVariant: ['tabular-nums'] }}>
              {it.status}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
});

function Counter({ openPicker }: { openPicker: () => void }) {
  const [space, setSpace] = useState(500);
  const { width } = useWindowDimensions();
  const undo = useDhikrStore(s => s.undo);
  const loaded = useDhikrStore(s => s.loaded);
  const selected = useDhikrStore((s) => s.selected);
  const step = useDhikrStore((s) => s.step);
  const tesbih = useDhikrStore((s) => s.tesbih);
  const count = useDhikrStore((s) => (s.selected === 'tesbihat' ? 0 : (s.counts[s.selected] ?? 0)));
  const targets = useDhikrStore((s) => s.targets);
  const haptics = useDhikrStore((s) => s.haptics);
  const tap = useDhikrStore((s) => s.tap);
  const scale = useRef(new Animated.Value(1)).current;

  const isTes = selected === 'tesbihat';
  const dhikr = dailyDhikrs.find((d) => d.id === selected);
  const target = isTes ? TESBIH_TARGET : targetOf(targets, selected);
  const n = isTes ? tesbih[step]! : count % target;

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

  const shownCount = allDone ? 99 : n;
  const shownTarget = allDone ? 99 : target;

  const canUndo = isTes ? n > 0 || (step > 0 && tesbih[step - 1] === TESBIH_TARGET) : count > 0;
  const compact = space < 490;
  const long = arabic.length > 30 || name.length > 20;
  const arabicSize = Math.min(width * (long ? 0.064 : 0.117), space * (long ? 0.047 : 0.08), 52);
  const rollerHeight = Math.min(space * 0.29, width * 0.51, 208);
  const numberSize = Math.min(space * 0.145, width * (shownTarget >= 1000 ? 0.135 : 0.2), 92);

  return (
    <View className="flex-1 items-center justify-evenly" onLayout={e => setSpace(e.nativeEvent.layout.height)}>
      <Pressable onPress={openPicker} accessibilityRole="button" accessibilityLabel={name + ', zikir ve hedef seçimi'}
        className="w-full items-center px-4">
        <Text className="text-center font-quran text-arabic" maxFontSizeMultiplier={1.15}
          style={{ fontSize: arabicSize, lineHeight: arabicSize * 1.85, writingDirection: 'rtl' }}>{arabic}</Text>
        <View className="flex-row items-center gap-2">
          <Text className="shrink text-center font-semibold text-text" maxFontSizeMultiplier={1.2}
            style={{ fontSize: long || compact ? 17 : 23 }}>{name}</Text>
          <Svg width={18} height={12} viewBox="0 0 18 12">
            <Path d="M2 2l7 7 7-7" stroke="#827498" strokeWidth={2.5} strokeLinecap="round" fill="none" />
          </Svg>
        </View>
      </Pressable>
      <View className="w-full items-center">
        <View className="flex-row items-baseline gap-3">
          <Animated.Text maxFontSizeMultiplier={1.1} className="font-semibold text-text"
            style={{ fontSize: numberSize, lineHeight: numberSize * 1.28, transform: [{ scale }] }}>{shownCount}</Animated.Text>
          <Text maxFontSizeMultiplier={1.1} className="font-medium text-muted" style={{ fontSize: numberSize * 0.43 }}>/ {shownTarget}</Text>
        </View>
        <View className="mt-1 h-2 w-[72%] rounded-full bg-[#e3d8eb]">
          <View style={{ width: `${100 * shownCount / shownTarget}%`, height: 8, borderRadius: 4, backgroundColor: '#ff7968' }} />
        </View>
      </View>
      <Roller height={rollerHeight} disabled={!loaded || allDone} advance={onPress} />
      <Text className="font-medium text-text" style={{ fontSize: compact ? 16 : 21 }}>
        {allDone ? 'Tesbihat tamamlandı' : 'Aşağı kaydır ↓'}
      </Text>
      <Pressable disabled={!canUndo} onPress={undo} accessibilityRole="button" accessibilityState={{ disabled: !canUndo }}
        className="min-h-11 flex-row items-center justify-center gap-2 px-5" style={{ opacity: canUndo ? 1 : 0.45 }}>
        <Svg width={21} height={21} viewBox="0 0 24 24">
          <Path d="M9 4L3 10l6 6M3 10h12a5 5 0 010 10h-4" fill="none" stroke="#92849f" strokeWidth={2} strokeLinecap="round" />
        </Svg>
        <Text className="font-medium text-base text-muted">Geri al</Text>
      </Pressable>
    </View>
  );
}

function TesbihatSteps() {
  const tesbih = useDhikrStore((s) => s.tesbih);
  const step = useDhikrStore((s) => s.step);
  const { fontScale } = useWindowDimensions();
  const setStep = useDhikrStore((s) => s.setStep);
  return (
    <View accessibilityRole="tablist" className="flex-row flex-wrap gap-2 px-4">
      {TESBIHAT.map((t, i) => {
        const active = i === step;
        const done = tesbih[i]! >= TESBIH_TARGET;
        return (
          <Pressable
            key={t.name}
            style={{ flexBasis: 100 * fontScale, flexGrow: 1, flexShrink: 1 }}
            onPress={() => setStep(i)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${t.name} ${tesbih[i]} / 33`}
            className={`min-h-[50px] justify-center rounded-card px-2.5 py-1.5 ${
              active ? 'border border-accent bg-accent-soft' : done ? 'border border-hairline bg-platinum-soft' : 'border border-hairline'
            }`}>
            <Text className={`font-medium text-[12.5px] ${active || done ? 'text-text' : 'text-muted'}`}>
              {t.name}
            </Text>
            <Text className={`font-sans text-[11px] ${done ? 'text-accent' : 'text-muted'}`} style={{ fontVariant: ['tabular-nums'] }}>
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
            className={`min-h-11 flex-1 items-center justify-center rounded-card border ${
              on ? 'border-accent bg-accent' : 'border-hairline bg-surface'
            }`}>
            <Text className={`font-medium text-[14px] ${on ? 'text-on-accent' : 'text-text'}`} style={{ fontVariant: ['tabular-nums'] }}>
              {t}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
