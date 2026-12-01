import type { ReactNode } from 'react';
import { Image, Pressable, Text, View, type PressableProps, type ViewProps } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';

/**
 * Ortak tasarım bileşenleri: "Mermer & Safir" dilinin tek kaynağı.
 *
 * Kurallar:
 * - Yüzeyler düz: beyaz mermer zemin, 1 px saç teli çerçeve, gölge yok denecek kadar az.
 * - Hiyerarşi renkle değil boşluk, çizgi ve punto ile kurulur.
 * - Başlıklar ince ve sıkı aralıklı; etiketler küçük büyük harf, geniş aralıklı.
 * - Safir yalnız vurguda (aktif durum, bağlantı, ilerleme); platin ayraç ve ikincil işaretlerde.
 */

/** "#1B3A6B" + 0.5 -> "rgba(27,58,107,0.5)" — SVG/stil içinde yarı saydam token. */
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** Gölgeler tek yerden. Mermer dilinde gölge çok sessiz: ayrımı çizgi yapar. */
export function useShadow() {
  const { colors, scheme } = useTheme();
  const dark = scheme === 'dark';
  return {
    /** Düz kart: gölge yok, yalnız çerçeve */
    flat: {},
    /** Hafifçe yükselen yüzey */
    card: {
      shadowColor: colors.shadow,
      shadowOpacity: dark ? 0.35 : 0.05,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 4 },
      elevation: 1,
    },
    /** Öne çıkan yüzey (seçili vakit, sayaç) */
    raised: {
      shadowColor: colors.shadow,
      shadowOpacity: dark ? 0.5 : 0.08,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 8 },
      elevation: 4,
    },
    /** Yüzen katman (alt menü) */
    float: {
      shadowColor: colors.shadow,
      shadowOpacity: dark ? 0.6 : 0.1,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: -2 },
      elevation: 12,
    },
  } as const;
}

type Tone = 'surface' | 'panel';
type Level = 'flat' | 'card' | 'raised';

function cardBase(tone: Tone, pressable: boolean) {
  const press = pressable ? (tone === 'panel' ? ' active:opacity-90' : ' active:bg-accent-soft') : '';
  return tone === 'panel'
    ? `rounded-card bg-panel${press}`
    : `rounded-card border border-hairline bg-surface${press}`;
}

/** Düz beyaz kart: saç teli çerçeve, keskin köşe yarıçapı. */
export function Card({
  children,
  tone = 'surface',
  level = 'flat',
  className,
  style,
  ...rest
}: ViewProps & { children?: ReactNode; tone?: Tone; level?: Level }) {
  const shadow = useShadow();
  return (
    <View className={`${cardBase(tone, false)} ${className ?? ''}`} style={[shadow[level], style]} {...rest}>
      {children}
    </View>
  );
}

/** Dokunulabilir kart. */
export function CardPressable({
  children,
  tone = 'surface',
  level = 'flat',
  className,
  style,
  ...rest
}: PressableProps & { children?: ReactNode; tone?: Tone; level?: Level; className?: string }) {
  const shadow = useShadow();
  return (
    <Pressable className={`${cardBase(tone, true)} ${className ?? ''}`} style={[shadow[level], style as object]} {...rest}>
      {children}
    </Pressable>
  );
}

/** Küçük büyük harf etiket: "GÜNÜN AYETİ". Panel üzerinde `onPanel`. */
export function Eyebrow({ children, onPanel, className }: { children: ReactNode; onPanel?: boolean; className?: string }) {
  return (
    <Text className={`font-medium text-[10px] tracking-label ${onPanel ? 'text-panel-accent' : 'text-label'} ${className ?? ''}`}>
      {children}
    </Text>
  );
}

/** Sayfa başlığı: ince, geniş puntolu, sıkı aralıklı; altında tam genişlik ayraç. */
const chapterArt = {
  book: require('../../assets/home/reading.png'),
  arch: require('../../assets/home/arch.png'),
  harbor: require('../../assets/home/harbor.png'),
  skyline: require('../../assets/home/skyline.png'),
};

export function ScreenTitle({ title, subtitle, right, art = 'skyline' }: {
  title: string; subtitle?: string; right?: ReactNode; art?: keyof typeof chapterArt;
}) {
  return (
    <View className="overflow-hidden rounded-[22px] bg-panel">
      <Image accessible={false} source={chapterArt[art]} resizeMode="cover"
        style={{ position: 'absolute', right: 0, width: '58%', height: '100%', opacity: 0.48 }} />
      <View className="min-h-[92px] flex-row items-center justify-between gap-3 px-4 py-3">
        <View className="min-w-0 flex-1 gap-1">
          <View className="mb-1 h-1 w-7 rounded-full bg-panel-accent" />
          <Text accessibilityRole="header" className="font-semibold text-[26px] leading-[32px] text-on-panel" numberOfLines={1} adjustsFontSizeToFit>
            {title}
          </Text>
          {subtitle ? <Text className="font-sans text-[12px] text-on-panel">{subtitle}</Text> : null}
        </View>
        {right}
      </View>
    </View>
  );
}

/** Bölüm başlığı: küçük büyük harf etiket + ince çizgi; sağda bağlantı olabilir. */
export function SectionHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View className="flex-row items-center gap-3">
      <Text className="font-medium text-[11px] tracking-label text-muted">{title.toLocaleUpperCase('tr')}</Text>
      <View className="h-px flex-1 bg-hairline" />
      {right}
    </View>
  );
}

/** Tam genişlik saç teli ayraç. */
export function Rule({ className }: { className?: string }) {
  return <View className={`h-px bg-hairline ${className ?? ''}`} />;
}

/** Küçük baklava işareti — süsleme ve ayraç noktası. */
export function Mark({ color, size = 8, opacity = 1 }: { color: string; size?: number; opacity?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10" opacity={opacity}>
      <Rect x={1.5} y={1.5} width={7} height={7} fill={color} transform="rotate(45 5 5)" />
    </Svg>
  );
}

/** Sağa oklu safir bağlantı ("Mushafta aç"). */
export function MoreLink({ label, onPress, onPanel }: { label: string; onPress: () => void; onPanel?: boolean }) {
  const { colors } = useTheme();
  const color = onPanel ? colors['panel-accent'] : colors.accent;
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8} className="min-h-8 flex-row items-center gap-1">
      <Text className="font-medium text-[12px]" style={{ color }}>
        {label}
      </Text>
      <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
        <Path d="M9 6l6 6-6 6" />
      </Svg>
    </Pressable>
  );
}

/** Yatay ilerleme çizgisi (halka değil): mermer dilinin ilerleme göstergesi. */
export function ProgressLine({
  value,
  tone = 'accent',
  height = 2,
}: {
  /** 0..1 */
  value: number;
  tone?: 'accent' | 'panel';
  height?: number;
}) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View className={`overflow-hidden rounded-full ${tone === 'panel' ? 'bg-on-panel/20' : 'bg-divider'}`} style={{ height }}>
      <View
        className={`h-full rounded-full ${tone === 'panel' ? 'bg-panel-accent' : 'bg-accent'}`}
        style={{ width: `${pct > 0 ? Math.max(1.5, pct * 100) : 0}%` }}
      />
    </View>
  );
}

/** Hap biçimli seçim şeridi (sekme / seçenek grubu). */
export function Segmented<T extends string | number>({
  value,
  items,
  onChange,
  label,
}: {
  value: T;
  items: { id: T; label: string }[];
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} className="flex-row gap-6 border-b border-hairline">
      {items.map((it) => {
        const active = it.id === value;
        return (
          <Pressable
            key={String(it.id)}
            onPress={() => onChange(it.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            className="min-h-11 justify-end pb-2.5">
            <Text className={`text-[13.5px] ${active ? 'font-medium text-text' : 'font-sans text-muted'}`}>{it.label}</Text>
            <View
              className={`absolute inset-x-0 bottom-[-1px] h-[2px] rounded-full ${active ? 'bg-accent' : 'bg-transparent'}`}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
