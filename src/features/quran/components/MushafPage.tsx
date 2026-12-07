import { memo, useMemo } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

import { AyahRosette } from './AyahRosette';

import { arabicNumber, BISMILLAH, stretchedBismillah, juzOf, locate, pageRange, quranMeal, quranText, simplifyScript, splitAllah, SURAHS, type QuranScript } from '../data';
import type { ReaderMode } from '../store';

/** Sayfa çerçevesi: temanın safir/çelik ailesinde */
const GOLD = '#4A6A9E';
/** Bilgisayar hattı mushaflarındaki turuncu ayet gülü ve lafza-i celâl rengi */
const ROSE = '#D9822B';
/** Vakıf (durak) işaretleri */
const STOP = '#E03131';
/** iOS iki yana yaslamada Arapçaya keşide ekliyor; harekeler kayıyor ve satır taşıyor → iOS'ta sağa yasla */
const JUSTIFY = Platform.OS === 'ios' ? 'right' : 'justify';
const ALLAH_LIGHT = '#C2255C';
const ALLAH_DARK = '#F783AC';

type Block =
  | { kind: 'header'; surah: number }
  | { kind: 'bismillah' }
  | { kind: 'ayahs'; items: { index: number; ayah: number; text: string }[] };

function buildBlocks(page: number, script: QuranScript): Block[] {
  const [a, b] = pageRange(page);
  const text = quranText();
  const blocks: Block[] = [];
  let run: Extract<Block, { kind: 'ayahs' }> | null = null;
  for (let i = a; i < b; i++) {
    const ref = locate(i);
    if (ref.ayah === 1) {
      run = null;
      blocks.push({ kind: 'header', surah: ref.surah });
      // Fâtiha'da besmele 1. ayettir; Tevbe besmelesizdir
      if (ref.surah !== 1 && ref.surah !== 9) blocks.push({ kind: 'bismillah' });
    }
    if (i === 1) run = null; // Fâtiha’nın ilk ayeti ayrı hat satırında gösterilir.
    if (!run) {
      run = { kind: 'ayahs', items: [] };
      blocks.push(run);
    }
    run.items.push({ index: i, ayah: ref.ayah, text: script === 'bilgisayar' ? simplifyScript(text[i]!) : text[i]! });
  }
  return blocks;
}

type Props = { page: number; mode: ReaderMode; fontSize: number; width: number; height?: number; script: QuranScript };

/** Tek mushaf sayfası: Medine mushafının sayfa bölümüne göre ayetler, sûre başlıkları ve besmele. */
export const MushafPage = memo(function MushafPage({ page, mode, fontSize: baseSize, width, height, script }: Props) {
  const { colors, scheme } = useTheme();
  const allahColor = scheme === 'dark' ? ALLAH_DARK : ALLAH_LIGHT;
  const blocks = useMemo(() => buildBlocks(page, script), [page, script]);
  const pc = script === 'bilgisayar';
  const fontSize = pc ? Math.round(baseSize * 0.95) : baseSize;
  const font = pc ? 'font-naskh' : 'font-quran';
  const [start] = pageRange(page);
  const juz = juzOf(start);
  // Harekeler (şedde+üstün vb.) satır kutusunun dışına taşmasın
  const lineHeight = Math.round(fontSize * (pc ? 2.25 : 2.15));
  const topPad = Math.round(fontSize * 0.3);

  return (
    <View style={height ? { width, height } : { width }} className="flex-1 px-3 pb-3">
      <View
        className="flex-1 rounded-md bg-paper p-1.5"
        style={{ borderWidth: 2, borderColor: GOLD, shadowColor: colors.shadow, shadowOpacity: scheme === 'dark' ? 0.5 : 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 2 }}>
        <View className="flex-1 rounded-sm" style={{ borderWidth: 1, borderColor: `${GOLD}99` }}>
          <View className="flex-row items-center justify-between border-b px-3 py-1.5" style={{ borderColor: `${GOLD}55` }}>
            <Text className="font-sans text-[10px] tracking-label text-muted">{juz}. CÜZ</Text>
            <Text className="font-quran text-[15px] leading-7 text-muted" numberOfLines={1}>
              {SURAHS[locate(start).surah - 1]!.ar}
            </Text>
          </View>

          <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 10, gap: 8 }} showsVerticalScrollIndicator={false}>
            {blocks.map((b, k) => {
              if (b.kind === 'header') return <SurahHeader key={`h${b.surah}`} surah={b.surah} />;
              if (b.kind === 'bismillah')
                return (
                  <Besmele key={`b${k}`} pc={pc} fontSize={fontSize} />
                );
              if (mode === 'mushaf' && b.items[0]?.index === 0)
                return (
                  <View key="fatiha-besmele" className="items-center">
                    <Besmele pc={pc} fontSize={fontSize} />
                    <Text><AyahMark ayah={1} pc={pc} size={fontSize} lineHeight={lineHeight} /></Text>
                  </View>
                );
              return mode === 'mushaf' ? (
                <Text
                  key={`a${k}`}
                 
                  className={`${font} text-text`}
                  style={{ fontSize, lineHeight, paddingTop: topPad, textAlign: JUSTIFY, writingDirection: 'rtl' }}>
                  {b.items.map((it) => (
                    <Text key={it.index}>
                      <AyahText text={it.text} pc={pc} allahColor={allahColor} />
                      <AyahMark ayah={it.ayah} pc={pc} size={fontSize} lineHeight={lineHeight} />
                    </Text>
                  ))}
                </Text>
              ) : (
                <MealList key={`m${k}`} items={b.items} pc={pc} allahColor={allahColor} font={font} fontSize={fontSize} lineHeight={lineHeight} dividerColor={colors.divider} />
              );
            })}
          </ScrollView>

          <View className="items-center border-t py-1" style={{ borderColor: `${GOLD}55` }}>
            <Text className="font-medium text-xs text-muted" style={{ fontVariant: ['tabular-nums'] }}>
              {page}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
});

function Besmele({ pc, fontSize }: { pc: boolean; fontSize: number }) {
  return (
    <Text
      selectable
      accessibilityLabel="Bismillâhirrahmânirrahîm"
      className={`${pc ? 'font-naskh' : 'font-quran'} self-stretch text-center text-arabic`}
      style={{ fontSize, lineHeight: Math.ceil(fontSize * 2.3), writingDirection: 'rtl' }}>
      {stretchedBismillah(8, pc ? undefined : BISMILLAH)}
    </Text>
  );
}

function SurahHeader({ surah }: { surah: number }) {
  const s = SURAHS[surah - 1]!;
  return (
    <View
      accessibilityRole="header"
      accessibilityLabel={`${s.tr} Sûresi, ${s.ayahs} ayet, ${s.type}`}
      className="my-1 items-center rounded-xl bg-accent-soft py-1.5"
      style={{ borderWidth: 1.5, borderColor: GOLD }}>
      <Text className="font-quran-medium text-[26px] leading-[46px] text-arabic">سُورَةُ {s.ar}</Text>
      <Text className="font-medium text-[11px] text-muted">
        {s.tr} · {s.ayahs} ayet · {s.type}
      </Text>
    </View>
  );
}

/** Meal görünümü: her ayetin altında Diyanet meali; birlikte çevrilen ayetler tek paragrafta. */
function MealList({
  items,
  pc,
  allahColor,
  font,
  fontSize,
  lineHeight,
  dividerColor,
}: {
  pc: boolean;
  allahColor: string;
  font: string;
  items: { index: number; ayah: number; text: string }[];
  fontSize: number;
  lineHeight: number;
  dividerColor: string;
}) {
  const meal = quranMeal();
  return (
    <View>
      {items.map((it, k) => {
        const t = meal[it.index]!;
        // Bu ayetle birlikte çevrilen sonraki ayetleri bul (meal boş olanlar)
        let end = it.index;
        while (end + 1 < meal.length && meal[end + 1] === '' && locate(end + 1).surah === locate(it.index).surah) end++;
        const range = end > it.index ? `${it.ayah}-${it.ayah + (end - it.index)}` : String(it.ayah);
        return (
          <View key={it.index} className="gap-2 py-3" style={{ borderTopWidth: k === 0 ? 0 : 1, borderColor: dividerColor }}>
            {it.index === 0 && <Besmele pc={pc} fontSize={fontSize} />}
            <Text className={`${font} text-text`} style={{ fontSize, lineHeight, paddingTop: Math.round(fontSize * 0.3), textAlign: 'right', writingDirection: 'rtl' }}>
              {it.index !== 0 && <AyahText text={it.text} pc={pc} allahColor={allahColor} />}
              <AyahMark ayah={it.ayah} pc={pc} size={fontSize} lineHeight={lineHeight} />
            </Text>
            {t !== '' && (
              <Text className="font-sans text-[15px] leading-6 text-text">
                <Text className="font-semibold text-accent">{range}. </Text>
                {t}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

/** Ayet metni; bilgisayar hattında lafza-i celâl renkli. */
function AyahText({ text, pc, allahColor }: { text: string; pc: boolean; allahColor: string }) {
  if (!pc) return <>{text}</>;
  return (
    <>
      {splitAllah(text).map((p, i) =>
        p.allah || p.stop ? (
          <Text key={i} style={{ color: p.allah ? allahColor : STOP }}>
            {p.t}
          </Text>
        ) : (
          p.t
        ),
      )}
    </>
  );
}

/** Ayet sonu: bilgisayar hattında turuncu ayet gülü (۝), Osmanî'de altın ﴿n﴾. */
function AyahMark({ ayah, pc, size, lineHeight }: { ayah: number; pc: boolean; size: number; lineHeight: number }) {
  // Scheherazade daha yüksek; satırı itmesin diye biraz küçük
  const fs = Math.round(size * 0.85);
  return pc ? (
    <Text>
      {' '}
      <AyahRosette ayah={ayah} size={Math.round(size * 1.05)} color={ROSE} />{' '}
    </Text>
  ) : (
    <Text className="font-quran" style={{ color: GOLD, fontSize: fs, lineHeight }}>{` ﴿${arabicNumber(ayah)}﴾ `}</Text>
  );
}
