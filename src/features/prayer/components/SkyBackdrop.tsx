import { memo, useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import type { PrayerKey } from '../prayerTimes';
import { skyThemes, type SkyTheme } from '../skyThemes';

type Props = {
  prayer: PrayerKey;
  width: number;
  height: number;
  /** Silüetin alttan karıştığı sayfa zemini rengi */
  fadeTo: string;
};

const FADE_MS = 700;
const useNativeDriver = Platform.OS !== 'web';

/**
 * Vakitler ekranının arka planı. Vakit değişince yeni gökyüzü eskisinin üstünde
 * yavaşça belirir; dağ ve cami şekilleri aynı olduğu için yalnızca renkler akar.
 */
export function SkyBackdrop({ prayer, width, height, fadeTo }: Props) {
  const nextId = useRef(1);
  const [layers, setLayers] = useState([{ id: 0, prayer }]);

  useEffect(() => {
    setLayers((current) => {
      if (current[current.length - 1]!.prayer === prayer) return current;
      const next = [...current, { id: nextId.current++, prayer }];
      // En alttaki katman her zaman tam opaktır; hızlı kaydırmada aradaki
      // yarım kalmış katmanlar atlanır ama alttaki silinmez
      if (next.length > 3) next.splice(1, next.length - 3);
      return next;
    });
  }, [prayer]);

  const groundH = (width * 220) / 390;

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {layers.map((layer, i) => (
        <FadeLayer
          key={layer.id}
          animate={i > 0}
          // Bu katman tam görünür oldu: altındakiler artık gereksiz
          onDone={() => setLayers((current) => current.filter((l) => l.id >= layer.id))}>
          <SkyLayer theme={skyThemes[layer.prayer]} width={width} height={height} groundH={groundH} />
        </FadeLayer>
      ))}

      {/* Silüetin alt kısmı sayfa zeminine sisle karışır */}
      <Svg width={width} height={64} style={{ position: 'absolute', left: 0, bottom: 0 }}>
        <Defs>
          <LinearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={fadeTo} stopOpacity={0} />
            <Stop offset="0.75" stopColor={fadeTo} stopOpacity={0.85} />
            <Stop offset="1" stopColor={fadeTo} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={64} fill="url(#mist)" />
      </Svg>
    </View>
  );
}

function FadeLayer({ animate, onDone, children }: { animate: boolean; onDone: () => void; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(animate ? 0 : 1)).current;

  useEffect(() => {
    if (!animate) return;
    Animated.timing(opacity, {
      toValue: 1,
      duration: FADE_MS,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver,
    }).start(({ finished }) => finished && onDone());
    // yalnızca katman ilk çizildiğinde başlar
  }, []);

  return <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>{children}</Animated.View>;
}

const SkyLayer = memo(function SkyLayer({
  theme,
  width,
  height,
  groundH,
}: {
  theme: SkyTheme;
  width: number;
  height: number;
  groundH: number;
}) {
  const horizonY = height - groundH * 0.45;
  // Aynı anda iki katman çizildiği için gradyan kimlikleri benzersiz olmalı
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  return (
    <>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.sky[0]} />
            <Stop offset="0.38" stopColor={theme.sky[1]} />
            <Stop offset="0.72" stopColor={theme.sky[2]} />
            <Stop offset="1" stopColor={theme.sky[3]} />
          </LinearGradient>
          <RadialGradient id={`glow${uid}`} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={theme.glow} stopOpacity={0.55} />
            <Stop offset="1" stopColor={theme.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill={`url(#sky${uid})`} />
        <Ellipse cx={width / 2} cy={horizonY} rx={width * 0.85} ry={height * 0.3} fill={`url(#glow${uid})`} />
        {theme.stars && <Stars width={width} height={height * 0.55} />}
        <Orb kind={theme.orb} width={width} height={height} horizonY={horizonY} />
        {theme.birds && <Birds color={theme.near} width={width} top={height * 0.48} />}
      </Svg>

      <Svg
        width={width}
        height={groundH}
        viewBox="0 0 390 220"
        preserveAspectRatio="xMidYMax meet"
        style={{ position: 'absolute', left: 0, bottom: 0 }}>
        <Path d="M0 122 L38 104 L84 114 L142 88 L200 108 L262 84 L322 106 L390 92 L390 220 L0 220 Z" fill={theme.far} opacity={0.55} />
        <Path d="M0 150 Q64 126 128 142 T252 136 T390 130 L390 220 L0 220 Z" fill={theme.mid} opacity={0.9} />
        {/* Kartlar silüetin alt ~80 birimini örter: cami küçültülüp onların üstüne oturtulur */}
        <G transform="translate(39 -2) scale(0.8)">
          <Mosque color={theme.near} />
        </G>
        <Path d="M0 172 Q96 160 195 166 T390 162 L390 220 L0 220 Z" fill={theme.near} />
      </Svg>
    </>
  );
});

/** Belirli yerlerde (her açılışta aynı) yıldızlar. */
function Stars({ width, height }: { width: number; height: number }) {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const stars = Array.from({ length: 34 }, () => ({
    x: rnd() * width,
    y: rnd() * height,
    r: 0.6 + rnd() * 1.1,
    o: 0.35 + rnd() * 0.55,
  }));
  return (
    <>
      {stars.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={s.o} />
      ))}
    </>
  );
}

function Orb({ kind, width, height, horizonY }: { kind: SkyTheme['orb']; width: number; height: number; horizonY: number }) {
  if (kind === 'moon') {
    const cx = 62;
    const cy = height * 0.21;
    const r = 19;
    return (
      <>
        <Circle cx={cx} cy={cy} r={r * 1.7} fill="#E8E6FF" opacity={0.08} />
        <Path
          d={`M ${cx} ${cy - r} A ${r} ${r} 0 1 0 ${cx} ${cy + r} A ${r * 0.7} ${r} 0 1 1 ${cx} ${cy - r} Z`}
          fill="#F4F2FF"
        />
      </>
    );
  }
  const pos = {
    'sun-high': { cx: 58, cy: height * 0.2, r: 20, color: '#FFFBEA' },
    'sun-low': { cx: width - 78, cy: height * 0.56, r: 26, color: '#FFF0D2' },
    'sun-set': { cx: width - 104, cy: horizonY - 6, r: 34, color: '#FFE2C0' },
  }[kind];
  return (
    <>
      <Circle cx={pos.cx} cy={pos.cy} r={pos.r * 1.9} fill={pos.color} opacity={0.12} />
      <Circle cx={pos.cx} cy={pos.cy} r={pos.r * 1.4} fill={pos.color} opacity={0.22} />
      <Circle cx={pos.cx} cy={pos.cy} r={pos.r} fill={pos.color} opacity={0.95} />
    </>
  );
}

function Birds({ color, width, top }: { color: string; width: number; top: number }) {
  const bird = (x: number, y: number, s: number) =>
    `M${x} ${y} q${4 * s} ${-4 * s} ${8 * s} 0 q${4 * s} ${-4 * s} ${8 * s} 0`;
  const common = { stroke: color, fill: 'none', strokeLinecap: 'round' as const };
  return (
    <>
      <Path d={bird(48, top + 52, 1.2)} {...common} strokeWidth={1.6} opacity={0.6} />
      <Path d={bird(74, top + 38, 0.9)} {...common} strokeWidth={1.4} opacity={0.5} />
      <Path d={bird(width - 44, top + 30, 1)} {...common} strokeWidth={1.5} opacity={0.55} />
    </>
  );
}

/** Osmanlı selâtin camisi silüeti: kasnaklı ana kubbe, yarım kubbeler, şerefeli minareler, serviler. */
function Mosque({ color }: { color: string }) {
  const minaret = (x: number, top: number, w: number, balconies: number[]) => (
    <>
      <Rect x={x - w / 2} y={top} width={w} height={220 - top} fill={color} />
      <Path d={`M${x - w / 2} ${top} L${x} ${top - 26} L${x + w / 2} ${top} Z`} fill={color} />
      <Rect x={x - 0.6} y={top - 34} width={1.2} height={9} fill={color} />
      {balconies.map((y) => (
        <Path key={y} d={`M${x - w / 2 - 3.5} ${y} h${w + 7} l-2 3 h${-(w + 3)} Z`} fill={color} />
      ))}
    </>
  );
  const dome = (cx: number, base: number, r: number) => (
    <Path d={`M${cx - r} ${base} C${cx - r} ${base - r * 1.05} ${cx + r} ${base - r * 1.05} ${cx + r} ${base} Z`} fill={color} />
  );
  const cypress = (x: number, base: number, h: number, w: number) => (
    <Path d={`M${x} ${base - h} C${x + w} ${base - h * 0.55} ${x + w} ${base} ${x} ${base} C${x - w} ${base} ${x - w} ${base - h * 0.55} ${x} ${base - h} Z`} fill={color} />
  );

  return (
    <>
      {/* serviler */}
      {cypress(18, 178, 46, 7)}
      {cypress(32, 182, 34, 6)}
      {cypress(372, 178, 46, 7)}
      {cypress(358, 182, 34, 6)}

      {/* minareler: dışta kısa, içte uzun */}
      {minaret(56, 92, 5, [124])}
      {minaret(334, 92, 5, [124])}
      {minaret(82, 40, 6, [78, 108])}
      {minaret(308, 40, 6, [78, 108])}

      {/* yan kanatlar ve küçük kubbeler */}
      <Rect x={92} y={150} width={206} height={70} fill={color} />
      {dome(110, 152, 14)}
      {dome(280, 152, 14)}
      {dome(140, 140, 16)}
      {dome(250, 140, 16)}

      {/* yarım kubbeler */}
      <Path d="M126 140 C126 116 144 104 164 104 L164 140 Z" fill={color} />
      <Path d="M264 140 C264 116 246 104 226 104 L226 140 Z" fill={color} />
      <Rect x={124} y={136} width={142} height={20} fill={color} />

      {/* kasnak ve ana kubbe */}
      <Rect x={160} y={98} width={70} height={42} fill={color} />
      <Path d="M157 100 C157 64 176 52 195 52 C214 52 233 64 233 100 Z" fill={color} />
      <Rect x={194.3} y={30} width={1.4} height={24} fill={color} />
      <Circle cx={195} cy={33} r={2.6} fill={color} />

    </>
  );
}
