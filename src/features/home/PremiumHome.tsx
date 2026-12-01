import { memo, useEffect, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { formatClock } from '@/features/prayer/format';
import { formatCountdown } from '@/features/prayer/format';
import { PrayerTracker } from './PrayerTracker';
import { HomeBackdrop } from './HomeBackdrop';
import { PrayerGlyph } from '@/features/prayer/components/PrayerGlyph';
import { useDhikrStore } from '@/features/dhikr/store';
import { useNow } from '@/features/prayer/useNow';
import { juzOf, locate, PAGE_COUNT, pageRange, SURAHS } from '@/features/quran/data';
import { openPage } from '@/features/quran/navigation';
import { useQuranStore } from '@/features/quran/store';

import { dayKey, usePrayerLog } from './prayerLog';
import type { DayState } from '@/features/prayer/prayerTimes';

const INK = '#071722';
const CARD = '#0D2835';
const LINE = 'rgba(190, 220, 225, 0.18)';
const TEXT = '#F4F0E8';
const MUTED = '#A9BBC2';
const GREEN = '#70D5A6';
const GOLD = '#D8BB7A';

type HeroProps = { state: DayState; selected: number };

/** Ana ekrandaki vakit kartı: gerçek vakit ve geri sayım verisini premium görsel katmana taşır. */
export function PremiumHero({ state, selected }: HeroProps) {
  const { width } = useWindowDimensions();
  const now = useNow(1000);
  const prayer = state.nextIndex === -1 && selected === 0 ? state.next : state.today[selected]!;
  const remaining = prayer.time.getTime() - now.getTime();
  const span = state.next.time.getTime() - state.periodStart.getTime();
  const progress = remaining <= 0 ? 1 : prayer === state.next || selected === state.nextIndex ? Math.max(0, Math.min(1, (now.getTime() - state.periodStart.getTime()) / span)) : 0;
  const countdown = remaining > 0 ? formatCountdown(remaining) + ' kaldı' : 'Vakti girdi';
  const size = Math.min(width - 104, 220);
  const circumference = Math.PI * (size - 18);

  return (
    <View style={styles.hero} accessible accessibilityRole="timer" accessibilityLabel={`${prayer.name}, ${formatClock(prayer.time)}, ${countdown}`}>
      <HomeBackdrop />

      <View style={styles.heroContent}>
        <Text style={styles.heroEyebrow}>{remaining > 0 ? 'VAKTE KALAN' : 'NAMAZ VAKTİ'}</Text>
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={size} height={size} style={StyleSheet.absoluteFill} viewBox={`0 0 ${size} ${size}`}>
            <Circle cx={size / 2} cy={size / 2} r={(size - 18) / 2} fill="none" stroke="rgba(218, 235, 237, 0.13)" strokeWidth="7" />
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={(size - 18) / 2}
              fill="none"
              stroke={GREEN}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - progress)}
              rotation="-90"
              origin={`${size / 2}, ${size / 2}`}
            />
          </Svg>
          <Svg width={23} height={27} viewBox="0 0 24 28"><Path d="M3 2h18M3 26h18M5 3v4c0 4 7 5 7 7s-7 3-7 7v4M19 3v4c0 4-7 5-7 7s7 3 7 7v4M8 23l4-4 4 4z" fill="none" stroke={GOLD} strokeWidth={1.6}/></Svg>
          <Text style={styles.prayerName}>{prayer.name}</Text>
          <Text style={styles.prayerTime}>{formatClock(prayer.time)}</Text>
          <View style={styles.countdownPill}>
            <Text style={styles.countdown}>{countdown}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export const PremiumPrayerStrip = memo(function PremiumPrayerStrip({ state, selected, onSelect }: { state: DayState; selected: number; onSelect: (index: number) => void }) {
  return (
    <View style={styles.prayerStrip} accessibilityRole="tablist" accessibilityLabel="Namaz vakitleri">
      {state.today.map((prayer, index) => {
        const active = index === selected;
        return (
          <Pressable key={prayer.key} onPress={() => onSelect(index)} accessibilityRole="tab" accessibilityState={{ selected: active }} style={[styles.prayerChip, active && styles.prayerChipActive]}>
            <PrayerGlyph prayer={prayer.key} ink={GOLD} size={24}/>
            <Text style={[styles.prayerChipName, active && styles.prayerChipActiveText]} numberOfLines={1}>{prayer.name}</Text>
            <Text style={[styles.prayerChipTime, active && styles.prayerChipActiveText]}>{formatClock(prayer.time)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
});

/** Tasarımdaki modüler alanlar mevcut Kur'an ve namaz takibi kayıtlarına bağlıdır. */
export function PremiumDashboard({ state, now }: { state: DayState; now: Date }) {
  const [showPrayers, setShowPrayers] = useState(false);
  const loadQuran = useQuranStore((s) => s.load);
  const lastPage = useQuranStore((s) => s.lastPage);
  const furthest = useQuranStore((s) => s.furthestPage);
  const loadPrayerLog = usePrayerLog((s) => s.load);
  const prayerLog = usePrayerLog((s) => s.log);
  useEffect(() => { loadQuran(); loadPrayerLog(); }, [loadQuran, loadPrayerLog]);

  const loadDhikr = useDhikrStore(s => s.load);
  const dhikrDone = useDhikrStore(s => s.day === dayKey(now) && s.tesbih.every(n => n >= 33));
  useEffect(() => { loadDhikr(); }, [loadDhikr]);
  const page = lastPage ?? 1;
  const ref = locate(pageRange(page)[0]);
  const surah = SURAHS[ref.surah - 1]!;
  const completed = (prayerLog[dayKey(now)] ?? []).length;
  const progress = Math.round((furthest / PAGE_COUNT) * 100);

  return (
    <View style={styles.dashboard}>
      <Modal visible={showPrayers} transparent animationType="fade" onRequestClose={() => setShowPrayers(false)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,12,20,.85)' }}>
          <View style={{ backgroundColor: '#102e3b', padding: 16, borderRadius: 24 }}>
            <PrayerTracker today={state.today} now={now}/>
            <Pressable accessibilityRole="button" onPress={() => setShowPrayers(false)} style={{ padding: 16, alignItems: 'center' }}><Text style={{ color: GOLD }}>Kapat</Text></Pressable>
          </View>
        </View>
      </Modal>
      <View style={styles.moduleRow}>
        <Pressable onPress={() => (lastPage ? openPage(lastPage) : router.push('/kuran'))} style={[styles.module, styles.quranModule]} accessibilityRole="link" accessibilityLabel="Kur'an yolculuğuna devam et">
          <Image source={require('../../../assets/home/quran.png')} style={styles.quranArt} />
          <BookMark />
          <Text style={styles.moduleEyebrow}>Kur’an Yolculuğu</Text>
          <Text style={styles.moduleTitle} numberOfLines={1}>{lastPage ? surah.tr : 'Okumaya başla'}</Text>
          <Text style={styles.moduleMeta}>{lastPage ? `${ref.ayah}. ayet · ${juzOf(pageRange(page)[0])}. cüz` : 'Fâtiha · Sayfa 1'}</Text>
          <Text style={styles.moduleMeta}>%{progress} tamamlandı</Text>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progress}%` }]} /></View>
          <View style={styles.moduleCta}><Text style={styles.moduleCtaText}>Devam et</Text><Arrow /></View>
        </Pressable>
        <View style={styles.module}>
          <RoutineMark />
          <Text style={styles.moduleEyebrow}>Günlük Rutin</Text>
          
          <Pressable accessibilityRole="link" accessibilityLabel="Namaz takibini aç" onPress={() => setShowPrayers(true)} style={styles.routineLine}><Dot done={completed >= 1} /><Text style={styles.routineText}>Namaz takibi</Text></Pressable>
          <Pressable accessibilityRole="link" onPress={() => router.push('/kuran')} style={styles.routineLine}><BookMark /><Text style={styles.routineText}>Kur’an oku</Text></Pressable>
          <Pressable accessibilityRole="link" onPress={() => router.push('/zikir')} style={styles.routineLine}><Dot done={dhikrDone} /><Text style={styles.routineText}>Tesbihat yap</Text></Pressable>
          <Text style={styles.completedText}>{completed}/5 namaz kaydı</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 4 }]}>Bugün için</Text>
      <View style={styles.quickRow}>
        <QuickAction label="Kıble Pusulası" icon="compass" onPress={() => router.push('/kible')} />
        <QuickAction label="Tesbihat" icon="beads" onPress={() => router.push('/zikir')} />
        <QuickAction label="Hadisler" icon="spark" onPress={() => router.push('/hadis')} />
      </View>
    </View>
  );
}

function QuickAction({ label, icon, onPress }: { label: string; icon: 'compass' | 'beads' | 'spark'; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.quickCard} accessibilityRole="link" accessibilityLabel={label}>
    <Image source={icon === 'compass' ? require('../../../assets/home/compass.png') : icon === 'beads' ? require('../../../assets/home/beads.png') : require('../../../assets/home/lantern.png')} style={styles.quickArt}/> 
    <Text style={styles.quickText} numberOfLines={2}>{label}</Text>
  </Pressable>;
}

function Dot({ done }: { done: boolean }) { return <View style={[styles.dot, done && styles.dotDone]}>{done && <Text style={styles.check}>✓</Text>}</View>; }
function Arrow() { return <Text style={styles.arrow}>›</Text>; }
function BookMark() { return <Svg width={26} height={26} viewBox="0 0 24 24"><Path d="M3 5.5C5.5 4.5 8.5 4.5 12 6c3.5-1.5 6.5-1.5 9-.5v13c-2.5-1-5.5-1-9 .5-3.5-1.5-6.5-1.5-9-.5zM12 6v13.5" fill="none" stroke={GOLD} strokeWidth={1.7} strokeLinecap="round" /></Svg>; }
function RoutineMark() { return <Svg width={26} height={26} viewBox="0 0 24 24"><Rect x="5" y="4" width="14" height="17" rx="2" fill="none" stroke={GOLD} strokeWidth={1.7}/><Path d="M8.5 12l2.1 2.1 4.8-5M9 3h6" fill="none" stroke={GOLD} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></Svg>; }

const styles = StyleSheet.create({
  hero: { height: 294, overflow: 'hidden' },
  heroContent: { flex: 1, alignItems: 'center', paddingTop: 64 },
  heroEyebrow: { color: '#BFD8D9', fontSize: 10, letterSpacing: 1.8, fontFamily: 'Poppins_500Medium' },
  prayerName: { color: TEXT, fontSize: 32, lineHeight: 42, fontFamily: 'Poppins_600SemiBold', marginTop: 2 },
  prayerTime: { color: '#F0CF92', fontSize: 28, lineHeight: 35, fontFamily: 'Poppins_500Medium', fontVariant: ['tabular-nums'] },
  countdownPill: { marginTop: 9, borderRadius: 99, paddingHorizontal: 13, paddingVertical: 5, backgroundColor: 'rgba(5,20,28,0.65)', borderWidth: 1, borderColor: 'rgba(112,213,166,0.62)' },
  countdown: { color: '#E7F7EC', fontFamily: 'Poppins_500Medium', fontSize: 12.5, fontVariant: ['tabular-nums'] },
  prayerStrip: { marginHorizontal: 16, marginTop: 0, padding: 3, borderRadius: 18, backgroundColor: '#0A222E', borderWidth: 1, borderColor: LINE, flexDirection: 'row' },
  prayerChip: { flex: 1, minHeight: 64, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  prayerChipActive: { backgroundColor: '#205344', borderWidth: 1, borderColor: 'rgba(216,187,122,0.72)' },
  prayerChipName: { color: MUTED, fontFamily: 'Poppins_400Regular', fontSize: 9.5 }, prayerChipTime: { color: TEXT, fontFamily: 'Poppins_500Medium', fontSize: 12.5, marginTop: 1, fontVariant: ['tabular-nums'] }, prayerChipActiveText: { color: '#FFFFFF' },
  dashboard: { gap: 13, paddingHorizontal: 16, paddingTop: 12 }, sectionTitle: { color: '#CFD8D6', fontSize: 19, letterSpacing: 0, fontFamily: 'Poppins_500Medium' },
  moduleRow: { flexDirection: 'row', gap: 10 }, module: { flex: 1, minHeight: 192, padding: 10, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, overflow: 'hidden' },
  quranArt: { position: 'absolute', left: 0, bottom: 0, width: '40%', height: '100%', opacity: 0.65, resizeMode: 'cover' }, quranModule: { backgroundColor: '#10313B', paddingLeft: 46 }, moduleEyebrow: { color: '#BBD3D7', fontSize: 12, letterSpacing: 0, fontFamily: 'Poppins_500Medium', marginTop: 10 }, moduleTitle: { color: TEXT, fontSize: 16, lineHeight: 21, fontFamily: 'Poppins_600SemiBold', marginTop: 5 }, moduleMeta: { color: MUTED, fontSize: 10.5, fontFamily: 'Poppins_400Regular', marginTop: 2 },
  progressTrack: { height: 5, marginTop: 13, backgroundColor: 'rgba(225,239,235,0.16)', borderRadius: 5, overflow: 'hidden' }, progressFill: { height: '100%', borderRadius: 5, backgroundColor: GREEN }, moduleCta: { marginTop: 'auto', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: 'rgba(216,187,122,0.75)', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 22 }, moduleCtaText: { color: '#F3D89F', fontSize: 11, fontFamily: 'Poppins_500Medium' }, arrow: { color: GOLD, fontSize: 25, lineHeight: 20, fontFamily: 'Poppins_400Regular' },
  routineLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, minHeight: 34, borderRadius: 20, borderWidth: 1, borderColor: LINE, paddingHorizontal: 6 }, dot: { height: 17, width: 17, borderRadius: 8.5, borderWidth: 1, borderColor: 'rgba(214,231,228,0.38)', alignItems: 'center', justifyContent: 'center' }, dotDone: { backgroundColor: GREEN, borderColor: GREEN }, check: { color: INK, fontSize: 12, lineHeight: 15, fontFamily: 'Poppins_700Bold' }, routineText: { color: '#E6EEEB', fontSize: 10.5, fontFamily: 'Poppins_400Regular' }, completedText: { color: GREEN, fontSize: 10, fontFamily: 'Poppins_500Medium', marginTop: 'auto' },
  quickRow: { flexDirection: 'row', gap: 10 }, quickCard: { flex: 1, height: 132, padding: 0, overflow: 'hidden', borderRadius: 18, backgroundColor: '#0B2632', borderWidth: 1, borderColor: LINE, justifyContent: 'space-between' }, quickIcon: { height: 42, width: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(216,187,122,0.1)' }, quickArt: { width: '100%', height: 94, resizeMode: 'cover' }, quickText: { paddingHorizontal: 8, paddingBottom: 10, color: TEXT, fontFamily: 'Poppins_500Medium', fontSize: 11.5, lineHeight: 16, paddingRight: 5 },
});
