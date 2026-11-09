import { memo, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

import { arabicNumber, BISMILLAH, juzOf, locate, pageRange, quranMeal, quranText, simplifyScript, SURAHS, type QuranScript } from '../data';
import type { ReaderMode } from '../store';

const GOLD = '#B08A3E';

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
  const { colors } = useTheme();
  const blocks = useMemo(() => buildBlocks(page, script), [page, script]);
  const pc = script === 'bilgisayar';
  // Naskh aynı punto değerinde daha iri görünür; görsel boyutu eşitle
  const fontSize = pc ? Math.round(baseSize * 0.87) : baseSize;
  const font = pc ? 'font-naskh' : 'font-quran';
  const [start] = pageRange(page);
  const juz = juzOf(start);
  const lineHeight = Math.round(fontSize * (pc ? 2 : 1.8));

  return (
    <View style={height ? { width, height } : { width }} className="flex-1 px-3 pb-3">
      <View
        className="flex-1 rounded-md bg-paper p-1.5"
        style={{ borderWidth: 2, borderColor: GOLD, shadowColor: '#3C2A0A', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
        <View className="flex-1 rounded-sm" style={{ borderWidth: 1, borderColor: `${GOLD}99` }}>
          <View className="flex-row items-center justify-between border-b px-3 py-1.5" style={{ borderColor: `${GOLD}55` }}>
            <Text className="font-medium text-[11px] text-muted">{juz}. Cüz</Text>
            <Text className="font-quran text-[15px] leading-7 text-muted" numberOfLines={1}>
              {SURAHS[locate(start).surah - 1]!.ar}
            </Text>
          </View>

          <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 10, gap: 8 }} showsVerticalScrollIndicator={false}>
            {blocks.map((b, k) => {
              if (b.kind === 'header') return <SurahHeader key={`h${b.surah}`} surah={b.surah} />;
              if (b.kind === 'bismillah')
                return (
                  <Text key={`b${k}`} accessibilityLabel="Besmele" className={`text-center ${pc ? 'font-naskh-medium' : 'font-quran-medium'} text-text`} style={{ fontSize: Math.round(fontSize * 1.15), lineHeight: Math.round(fontSize * 2.1), paddingVertical: 4 }}>
                    {pc ? simplifyScript(BISMILLAH) : BISMILLAH}
                  </Text>
                );
              return mode === 'mushaf' ? (
                <Text
                  key={`a${k}`}
                 
                  className={`${font} text-text`}
                  style={{ fontSize, lineHeight, textAlign: 'justify', writingDirection: 'rtl' }}>
                  {b.items.map((it) => (
                    <Text key={it.index}>
                      {it.text}
                      <Text className="font-quran" style={{ color: GOLD }}>{` ﴿${arabicNumber(it.ayah)}﴾ `}</Text>
                    </Text>
                  ))}
                </Text>
              ) : (
                <MealList key={`m${k}`} items={b.items} font={font} fontSize={fontSize} lineHeight={lineHeight} dividerColor={colors.divider} />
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
  font,
  fontSize,
  lineHeight,
  dividerColor,
}: {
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
            <Text className={`${font} text-text`} style={{ fontSize, lineHeight, textAlign: 'right', writingDirection: 'rtl' }}>
              {it.text}
              <Text className="font-quran" style={{ color: GOLD }}>{` ﴿${arabicNumber(it.ayah)}﴾`}</Text>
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
