import { memo, useId, useMemo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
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

const ORDER: PrayerKey[] = ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'];

type Props = {
  /** Kart karuselinin kaydırma konumu: 0 = İmsak … 5 = Yatsı (ara değerler kaydırma sırasında) */
  position: Animated.AnimatedInterpolation<number>;
  width: number;
  height: number;
  /** Silüetin alttan karıştığı sayfa zemini rengi */
  fadeTo: string;
};

/**
 * Gök küresi: kartlar kaydırıldıkça gökyüzü parmakla birlikte döner.
 * Güneş ve ay yörüngelerinde ilerleyip ufkun arkasına batar, yıldızlar küreyle döner,
 * gökyüzü ve silüet renkleri komşu vakitler arasında akar.
 */
export function SkyBackdrop({ position, width, height, fadeTo }: Props) {
  const groundH = (width * 220) / 390;
  const horizonY = height - groundH * 0.45;

  // Katman i, konum i-1'den i'ye giderken belirir; alttakiler tam opak kalır
  const fades = useMemo(
    () =>
      ORDER.map((_, i) =>
        i === 0
          ? 1
          : position.interpolate({ inputRange: [i - 1, i], outputRange: [0, 1], extrapolate: 'clamp' }),
      ),
    [position],
  );

  const orbits = useMemo(() => buildOrbits(position, width, height, horizonY), [position, width, height, horizonY]);

  const starOpacity = position.interpolate({
    inputRange: [0, 0.8, 4.2, 5],
    outputRange: [1, 0, 0, 1],
    extrapolate: 'clamp',
  });
  const starSpin = position.interpolate({ inputRange: [0, 5], outputRange: ['-20deg', '40deg'] });
  const starSize = Math.max(width, height) * 2;

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {/* 1. gökyüzü */}
      {ORDER.map((key, i) => (
        <Animated.View key={key} style={[StyleSheet.absoluteFill, { opacity: fades[i] }]}>
          <SkyLayer theme={skyThemes[key]} width={width} height={height} horizonY={horizonY} />
        </Animated.View>
      ))}

      {/* 2. kürenin merkezi ufukta: yıldızlar onunla döner */}
      <Animated.View
        style={{
          position: 'absolute',
          width: starSize,
          height: starSize,
          left: width / 2 - starSize / 2,
          top: horizonY - starSize / 2,
          opacity: starOpacity,
          transform: [{ rotate: starSpin }],
        }}>
        <Stars size={starSize} />
      </Animated.View>

      {/* 3. güneş ve ay yörüngede */}
      <Animated.View style={[styles.orb, { transform: [{ translateX: orbits.sunX }, { translateY: orbits.sunY }] }]}>
        <Sun />
      </Animated.View>
      <Animated.View style={[styles.orb, { transform: [{ translateX: orbits.moonX }, { translateY: orbits.moonY }] }]}>
        <Moon />
      </Animated.View>

      {/* 4. tepeler ve cami: önde, güneş ve ay arkalarına batar */}
      {ORDER.map((key, i) => (
        <Animated.View key={`g-${key}`} style={[styles.ground, { height: groundH, opacity: fades[i] }]}>
          <GroundLayer theme={skyThemes[key]} width={width} height={groundH} />
        </Animated.View>
      ))}

      {/* 5. silüetin alt kısmı sayfa zeminine sisle karışır */}
      <Svg width={width} height={64} style={styles.mist}>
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

const ORB = 120; // güneş/ay kutusunun boyu (hale dahil)

const styles = StyleSheet.create({
  orb: { position: 'absolute', left: -ORB / 2, top: -ORB / 2, width: ORB, height: ORB },
  ground: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  mist: { position: 'absolute', left: 0, bottom: 0 },
});

/**
 * Güneş ve ayın her vakitteki yeri. Kaydırdıkça hepsi aynı yöne (soldan sağa) ilerler:
 * güneş solda doğar, öğlede tepeye çıkar, akşam sağda batar; ay gece soldan yükselir.
 * Ara noktalar yayı ufkun altından / gökyüzünün üstünden geçirir.
 */
function buildOrbits(
  position: Props['position'],
  w: number,
  h: number,
  horizon: number,
) {
  const below = horizon + 90;
  const sun: [number, number, number][] = [
    // [konum, x, y]
    [0, w * 0.02, below],
    [1, w * 0.13, horizon - 34],
    [1.5, w * 0.12, h * 0.3],
    [2, w * 0.82, h * 0.2],
    [3, w * 0.83, h * 0.56],
    [4, w * 0.72, horizon - 4],
    [5, w * 0.98, below],
  ];
  const moon: [number, number, number][] = [
    [0, w * 0.82, h * 0.2],
    [1, w * 0.98, below],
    [2.5, w * 0.5, below + 40],
    [4, w * 0.02, below],
    [5, w * 0.15, h * 0.21],
  ];
  const interp = (pts: [number, number, number][], idx: 1 | 2) =>
    position.interpolate({
      inputRange: pts.map((p) => p[0]),
      outputRange: pts.map((p) => p[idx]),
      extrapolate: 'clamp',
    });
  return { sunX: interp(sun, 1), sunY: interp(sun, 2), moonX: interp(moon, 1), moonY: interp(moon, 2) };
}

const SkyLayer = memo(function SkyLayer({
  theme,
  width,
  height,
  horizonY,
}: {
  theme: SkyTheme;
  width: number;
  height: number;
  horizonY: number;
}) {
  // Aynı anda birkaç katman çizildiği için gradyan kimlikleri benzersiz olmalı
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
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
      {theme.birds && <Birds color={theme.near} width={width} top={height * 0.48} />}
    </Svg>
  );
});

const GroundLayer = memo(function GroundLayer({ theme, width, height }: { theme: SkyTheme; width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 390 220" preserveAspectRatio="xMidYMax meet">
      <Path d="M0 122 L38 104 L84 114 L142 88 L200 108 L262 84 L322 106 L390 92 L390 220 L0 220 Z" fill={theme.far} opacity={0.55} />
      <Path d="M0 150 Q64 126 128 142 T252 136 T390 130 L390 220 L0 220 Z" fill={theme.mid} opacity={0.9} />
      {/* Kartlar silüetin alt ~80 birimini örter: cami küçültülüp onların üstüne oturtulur */}
      <G transform="translate(39 -2) scale(0.8)">
        <Mosque color={theme.near} />
      </G>
      <Path d="M0 172 Q96 160 195 166 T390 162 L390 220 L0 220 Z" fill={theme.near} />
    </Svg>
  );
});

function Sun() {
  const c = ORB / 2;
  return (
    <Svg width={ORB} height={ORB}>
      <Circle cx={c} cy={c} r={50} fill="#FFF0D2" opacity={0.12} />
      <Circle cx={c} cy={c} r={37} fill="#FFF0D2" opacity={0.22} />
      <Circle cx={c} cy={c} r={26} fill="#FFF2D8" opacity={0.96} />
    </Svg>
  );
}

function Moon() {
  const c = ORB / 2;
  const r = 19;
  return (
    <Svg width={ORB} height={ORB}>
      <Circle cx={c} cy={c} r={r * 1.7} fill="#E8E6FF" opacity={0.08} />
      <Path
        d={`M ${c} ${c - r} A ${r} ${r} 0 1 0 ${c} ${c + r} A ${r * 0.7} ${r} 0 1 1 ${c} ${c - r} Z`}
        fill="#F4F2FF"
      />
    </Svg>
  );
}

/** Kürenin üzerindeki sabit yıldızlar (her açılışta aynı yerlerde). */
const Stars = memo(function Stars({ size }: { size: number }) {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const stars = Array.from({ length: 140 }, () => ({
    x: rnd() * size,
    y: rnd() * size,
    r: 0.6 + rnd() * 1.1,
    o: 0.35 + rnd() * 0.55,
  }));
  return (
    <Svg width={size} height={size}>
      {stars.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={s.o} />
      ))}
    </Svg>
  );
});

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
      {cypress(18, 178, 46, 7)}
      {cypress(32, 182, 34, 6)}
      {cypress(372, 178, 46, 7)}
      {cypress(358, 182, 34, 6)}

      {minaret(56, 92, 5, [124])}
      {minaret(334, 92, 5, [124])}
      {minaret(82, 40, 6, [78, 108])}
      {minaret(308, 40, 6, [78, 108])}

      <Rect x={92} y={150} width={206} height={70} fill={color} />
      {dome(110, 152, 14)}
      {dome(280, 152, 14)}
      {dome(140, 140, 16)}
      {dome(250, 140, 16)}

      <Path d="M126 140 C126 116 144 104 164 104 L164 140 Z" fill={color} />
      <Path d="M264 140 C264 116 246 104 226 104 L226 140 Z" fill={color} />
      <Rect x={124} y={136} width={142} height={20} fill={color} />

      <Rect x={160} y={98} width={70} height={42} fill={color} />
      <Path d="M157 100 C157 64 176 52 195 52 C214 52 233 64 233 100 Z" fill={color} />
      <Rect x={194.3} y={30} width={1.4} height={24} fill={color} />
      <Circle cx={195} cy={33} r={2.6} fill={color} />
    </>
  );
}
