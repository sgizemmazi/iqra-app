import { BrandLogo } from '@/components/BrandLogo';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BeadsIcon, BookIcon, BookmarkCheckIcon, MosqueIcon, ScrollIcon } from '@/components/icons';
import { dayState } from '@/features/prayer/prayerTimes';
import { formatClock } from '@/features/prayer/format';
import { usePlace } from '@/features/prayer/useLocation';
import { useNow } from '@/features/prayer/useNow';
import { useQuranStore } from '@/features/quran/store';
import { locate, pageRange, SURAHS } from '@/features/quran/data';
import { openPage } from '@/features/quran/navigation';
import { PrayerTracker } from '@/features/home/PrayerTracker';

const scenes = [
  require('../../../assets/home/arch.png'),
  require('../../../assets/home/harbor.png'),
  require('../../../assets/home/skyline.png'),
];
const ink = '#141d56';
const coral = '#ffa09e';
const links = [
  { title: 'Kur’an oku', icon: BookIcon, route: '/kuran' },
  { title: 'Hadis oku', icon: ScrollIcon, route: '/hadis' },
  { title: 'Hafızlık', icon: BookmarkCheckIcon, route: '/hafizlik' },
  { title: 'Zikir listem', icon: BeadsIcon, route: '/zikir' },
] as const;

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [viewportHeight, setViewportHeight] = useState(0);
  const tall = Math.max(200, viewportHeight || height - insets.top);
  const short = Math.min(204, tall * 0.34);
  const travel = tall - short;
  const offset = useRef(new Animated.Value(0)).current;
  const scroll = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const blend = (values: number[]) => offset.interpolate({
    inputRange: [0, travel * 0.55, travel], outputRange: values, extrapolate: 'clamp',
  });
  const { place, status } = usePlace();
  const minute = Math.floor(useNow(15000).getTime() / 60000);
  const state = useMemo(() => dayState(place, new Date(minute * 60000)), [place, minute]);
  const [choice, setChoice] = useState<{ index: number; period: number }>();
  const current = choice?.period === +state.next.time ? choice.index : state.nextIndex;
  const prayer = state.today[current] ?? state.next;
  const { lastPage, bookmarks, toggleBookmark, load } = useQuranStore();
  useEffect(() => { void load(); }, [load]);
  const page = lastPage ?? 1;
  const verse = locate(pageRange(page)[0]);
  const saved = bookmarks.includes(page);

  return <View style={{ flex: 1, backgroundColor: '#172c72', paddingTop: insets.top }}>
    <View style={{ flex: 1, overflow: 'hidden' }} onLayout={e => setViewportHeight(e.nativeEvent.layout.height)}>
    <Animated.ScrollView ref={scroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: offset } } }], { useNativeDriver: false })}>
      <View style={{ height: tall }} />
      <View style={s.menu}>{[
        { title: 'Ana Sayfa', icon: MosqueIcon, action: () => scroll.current?.scrollTo({ y: 0 }) },
        { title: 'Kur’an', icon: BookIcon, action: () => router.push('/kuran') },
        { title: 'Namaz', icon: MosqueIcon, action: () => scroll.current?.scrollToEnd() },
        { title: 'Kıble', icon: BeadsIcon, action: () => router.push('/kible') },
        { title: 'Ayarlar', icon: BookmarkCheckIcon, action: () => router.push('/hafizlik-ayarlar') },
      ].map(({ title, icon: Icon, action }, i) => <Pressable key={title} onPress={action} style={s.time}><Icon size={21} color={i ? ink : '#c95153'}/><Text style={s.small}>{title}</Text></Pressable>)}</View>
      <View style={[s.body, { minHeight: tall - short, paddingBottom: insets.bottom + 24 }]}>
        <View style={s.strip}>{state.today.map((item, index) =>
          <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{ selected: current === index }}
            onPress={() => setChoice({ index, period: +state.next.time })} style={[s.time, current === index && s.active]}>
            <Text style={s.small}>{item.name}</Text><Text style={s.bold}>{formatClock(item.time)}</Text>
          </Pressable>)}</View>
        <View style={s.card}>
          <Image source={require('../../../assets/home/reading.png')} style={s.bookArt} />
          <View style={{ width: '56%', gap: 6 }}>
            <Text style={s.bold}>{lastPage ? 'Kaldığın yer' : 'Kur’an yolculuğun'}</Text>
            <Text style={s.title}>{SURAHS[verse.surah - 1]?.tr} Suresi</Text>
            <Text style={s.small}>{verse.surah}. Sure · {verse.ayah}. Ayet</Text>
            <Pressable style={s.cta} onPress={() => openPage(page)}><Text style={s.bold}>{lastPage ? 'Devam et' : 'Okumaya başla'} →</Text></Pressable>
          </View>
          <Pressable accessibilityLabel="Sayfa imi" accessibilityRole="button" accessibilityState={{ selected: saved }} onPress={() => toggleBookmark(page)} style={s.mark}><BookmarkCheckIcon color={ink} filled={saved} size={22}/></Pressable>
        </View>
        <Text style={s.title}>Günlük rutin</Text>
        <View style={s.row}>{links.map(({ title, icon: Icon, route }) =>
          <Pressable key={route} style={s.tile} onPress={() => router.push(route)}><Icon color={ink}/><Text style={s.small}>{title}</Text></Pressable>)}</View>
        <PrayerTracker today={state.today} now={new Date(minute * 60000)}/>
      </View>
    </Animated.ScrollView>
    <Animated.View pointerEvents="box-none" style={[s.hero, { top: 0, height: blend([tall, tall - travel * 0.55, short]) }]}>
      {scenes.map((source, i) => <Animated.Image key={i} pointerEvents="none" source={source} resizeMode="stretch"
        style={[s.art, { opacity: i === 0 ? 1 : i === 1 ? blend([0, 1, 1]) : blend([0, 0, 1]) }]}/>)}
      <View pointerEvents="box-none" style={s.top}><View style={{ flex: 1 }}><BrandLogo /></View><Pressable accessibilityLabel="Kıble pusulası" onPress={() => router.push('/kible')}><Text style={s.tool}>⌖</Text></Pressable><Pressable accessibilityLabel="Ayarlar" onPress={() => router.push('/hafizlik-ayarlar')}><Text style={s.tool}>⚙</Text></Pressable></View>
      <Animated.View pointerEvents="box-none" style={{ position: 'absolute', left: blend([width * .40, width * .54, 22]), top: blend([tall * .18, tall * .10, 56]) }}>
        <Pressable accessibilityLabel="Konum seç" onPress={() => router.push('/konum')}><Text numberOfLines={1} style={s.city}>⌖ {place.label}</Text></Pressable>
        {status === 'denied' && <Text style={s.hint}>Konum izni kapalı</Text>}
        <Text style={s.hint}>{current === state.nextIndex ? 'Sıradaki vakit' : 'Seçilen vakit'}</Text>
        <Animated.Text style={[s.name, { fontSize: blend([43, 37, 23]) }]}>{prayer.name}</Animated.Text>
        <Animated.Text style={[s.hour, { fontSize: blend([44, 36, 24]) }]}>{formatClock(prayer.time)}</Animated.Text>
      </Animated.View>
    </Animated.View>
    </View>
  </View>;
}

const s = StyleSheet.create({
  menu: { flexDirection: 'row', backgroundColor: '#eee9fb', padding: 5 },
  hero: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  art: { position: 'absolute', width: '100%', height: '100%' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 22, height: 52 },
  tool: { fontSize: 22, color: 'white', padding: 4 },
  city: { color: 'white', fontSize: 16, fontWeight: '600', paddingVertical: 4 },
  hint: { color: '#fff', fontSize: 14 }, name: { color: 'white', fontWeight: '700' }, hour: { color: 'white', fontVariant: ['tabular-nums'] },
  body: { backgroundColor: '#d9d1f0', padding: 14, gap: 14 },
  row: { flexDirection: 'row', gap: 7 }, strip: { flexDirection: 'row', backgroundColor: '#eee9fb', borderRadius: 19, padding: 5 },
  time: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10, borderRadius: 14 },
  small: { fontSize: 12, color: ink }, bold: { fontSize: 14, fontWeight: '600', color: ink }, active: { backgroundColor: coral },
  card: { borderRadius: 23, backgroundColor: '#ddd6f3', borderWidth: 1, borderColor: '#f6f2ff', overflow: 'hidden', minHeight: 192, padding: 16, justifyContent: 'center' },
  bookArt: { position: 'absolute', right: 0, top: 0, height: '100%', width: '47%' },
  title: { fontSize: 23, color: ink, fontWeight: '700' },
  cta: { alignSelf: 'flex-start', backgroundColor: coral, paddingHorizontal: 13, paddingVertical: 10, marginTop: 12, borderRadius: 20 },
  mark: { position: 'absolute', right: 8, bottom: 8, borderRadius: 22, backgroundColor: '#eee9fb', padding: 10 },
  tile: { flex: 1, minHeight: 74, borderRadius: 16, backgroundColor: '#eae5f7', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
