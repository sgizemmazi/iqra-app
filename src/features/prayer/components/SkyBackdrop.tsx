import { memo, useId, useMemo } from "react";
import { Animated, StyleSheet, View } from "react-native";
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
} from "react-native-svg";

import type { PrayerKey } from "../prayerTimes";
import { skyThemes, type SkyTheme } from "../skyThemes";

const ORDER: PrayerKey[] = [
  "imsak",
  "gunes",
  "ogle",
  "ikindi",
  "aksam",
  "yatsi",
];

type Props = {
  /** Kart karuselinin kaydırma konumu: 0 = İmsak … 5 = Yatsı (ara değerler kaydırma sırasında) */
  position: Animated.AnimatedInterpolation<number>;
  width: number;
  height: number;
  /** Silüetin alttan karıştığı sayfa zemini rengi */
  fadeTo: string;
  /** Güneş ve ay gösterilsin mi (kıble sayfasında pusulayla çakışmasın diye kapalı) */
  orbs?: boolean;
  /**
   * Seçili vakit. Yalnızca onun çevresindeki katmanlar çizilir (6 yerine en fazla 3):
   * kaydırmada tek seferde bir kart geçildiği için yeterlidir ve çizim yükünü yarıya indirir.
   */
  around?: number;
};

/**
 * Gök küresi: kartlar kaydırıldıkça gökyüzü parmakla birlikte döner.
 * Güneş ve ay yörüngelerinde ilerleyip ufkun arkasına batar, yıldızlar küreyle döner,
 * gökyüzü ve silüet renkleri komşu vakitler arasında akar.
 */
export const SkyBackdrop = memo(function SkyBackdrop({
  position,
  width,
  height,
  fadeTo,
  orbs = true,
  around,
}: Props) {
  const groundH = (width * 220) / 390;
  const horizonY = height - groundH * 0.45;

  // Çizilecek katman aralığı
  const lo = around == null ? 0 : Math.max(0, around - 1);
  const hi =
    around == null ? ORDER.length - 1 : Math.min(ORDER.length - 1, around + 1);
  const visible = ORDER.map((key, i) => ({ key, i })).filter(
    ({ i }) => i >= lo && i <= hi,
  );

  // Katman i, konum i-1'den i'ye giderken belirir; en alttaki çizilen katman hep tam opak
  const fades = useMemo(
    () =>
      ORDER.map((_, i) =>
        i <= lo
          ? 1
          : position.interpolate({
              inputRange: [i - 1, i],
              outputRange: [0, 1],
              extrapolate: "clamp",
            }),
      ),
    [position, lo],
  );
  const showStars = lo <= 1 || hi >= 4;

  const orbits = useMemo(
    () => buildOrbits(position, width, height, horizonY),
    [position, width, height, horizonY],
  );

  const starOpacity = position.interpolate({
    inputRange: [0, 0.8, 4.2, 5],
    outputRange: [1, 0, 0, 1],
    extrapolate: "clamp",
  });
  const starSpin = position.interpolate({
    inputRange: [0, 5],
    outputRange: ["-20deg", "40deg"],
  });
  const starSize = Math.max(width, height) * 2;

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* 1. gökyüzü */}
      {visible.map(({ key, i }) => (
        <Animated.View
          key={key}
          renderToHardwareTextureAndroid
          shouldRasterizeIOS
          style={[StyleSheet.absoluteFill, { opacity: fades[i] }]}
        >
          <SkyLayer
            theme={skyThemes[key]}
            width={width}
            height={height}
            horizonY={horizonY}
          />
        </Animated.View>
      ))}

      {/* 2. kürenin merkezi ufukta: yıldızlar onunla döner */}
      {showStars && (
        <Animated.View
          renderToHardwareTextureAndroid
          shouldRasterizeIOS
          style={{
            position: "absolute",
            width: starSize,
            height: starSize,
            left: width / 2 - starSize / 2,
            top: horizonY - starSize / 2,
            opacity: starOpacity,
            transform: [{ rotate: starSpin }],
          }}
        >
          <Stars size={starSize} />
        </Animated.View>
      )}

      {/* 3. güneş ve ay yörüngede */}
      {orbs && (
        <>
          <Animated.View
            style={[
              styles.orb,
              {
                transform: [
                  { translateX: orbits.sunX },
                  { translateY: orbits.sunY },
                ],
              },
            ]}
          >
            <Sun />
          </Animated.View>
          <Animated.View
            style={[
              styles.orb,
              {
                transform: [
                  { translateX: orbits.moonX },
                  { translateY: orbits.moonY },
                ],
              },
            ]}
          >
            <Moon />
          </Animated.View>
        </>
      )}

      {/* 4. tepeler ve cami: önde, güneş ve ay arkalarına batar */}
      {visible.map(({ key, i }) => (
        <Animated.View
          key={`g-${key}`}
          renderToHardwareTextureAndroid
          shouldRasterizeIOS
          style={[styles.ground, { height: groundH, opacity: fades[i] }]}
        >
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
});

const ORB = 120; // güneş/ay kutusunun boyu (hale dahil)

const styles = StyleSheet.create({
  orb: {
    position: "absolute",
    left: -ORB / 2,
    top: -ORB / 2,
    width: ORB,
    height: ORB,
  },
  ground: { position: "absolute", left: 0, right: 0, bottom: 0 },
  mist: { position: "absolute", left: 0, bottom: 0 },
});

/**
 * Güneş ve ayın her vakitteki yeri. Kaydırdıkça hepsi aynı yöne (soldan sağa) ilerler:
 * güneş solda doğar, öğlede tepeye çıkar, akşam sağda batar; ay gece soldan yükselir.
 * Ara noktalar yayı ufkun altından / gökyüzünün üstünden geçirir.
 */
function buildOrbits(
  position: Props["position"],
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
      extrapolate: "clamp",
    });
  return {
    sunX: interp(sun, 1),
    sunY: interp(sun, 2),
    moonX: interp(moon, 1),
    moonY: interp(moon, 2),
  };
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
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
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
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill={`url(#sky${uid})`}
      />
      <Ellipse
        cx={width / 2}
        cy={horizonY}
        rx={width * 0.85}
        ry={height * 0.3}
        fill={`url(#glow${uid})`}
      />
      {theme.birds && (
        <Birds color={theme.near} width={width} top={height * 0.48} />
      )}
    </Svg>
  );
});

const GroundLayer = memo(function GroundLayer({
  theme,
  width,
  height,
}: {
  theme: SkyTheme;
  width: number;
  height: number;
}) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 390 220"
      preserveAspectRatio="xMidYMax meet"
    >
      <Path
        d="M0 122 L38 104 L84 114 L142 88 L200 108 L262 84 L322 106 L390 92 L390 220 L0 220 Z"
        fill={theme.far}
        opacity={0.55}
      />
      <Path
        d="M0 150 Q64 126 128 142 T252 136 T390 130 L390 220 L0 220 Z"
        fill={theme.mid}
        opacity={0.9}
      />
      {/* Kartlar silüetin alt ~80 birimini örter: cami küçültülüp onların üstüne oturtulur */}
      <G transform="translate(39 -2) scale(0.8)">
        <Mosque color={theme.near} />
      </G>
      <Path
        d="M0 172 Q96 160 195 166 T390 162 L390 220 L0 220 Z"
        fill={theme.near}
      />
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
        <Circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#FFFFFF"
          opacity={s.o}
        />
      ))}
    </Svg>
  );
});

function Birds({
  color,
  width,
  top,
}: {
  color: string;
  width: number;
  top: number;
}) {
  const bird = (x: number, y: number, s: number) =>
    `M${x} ${y} q${4 * s} ${-4 * s} ${8 * s} 0 q${4 * s} ${-4 * s} ${8 * s} 0`;
  const common = {
    stroke: color,
    fill: "none",
    strokeLinecap: "round" as const,
  };
  return (
    <>
      <Path
        d={bird(48, top + 52, 1.2)}
        {...common}
        strokeWidth={1.6}
        opacity={0.6}
      />
      <Path
        d={bird(74, top + 38, 0.9)}
        {...common}
        strokeWidth={1.4}
        opacity={0.5}
      />
      <Path
        d={bird(width - 44, top + 30, 1)}
        {...common}
        strokeWidth={1.5}
        opacity={0.55}
      />
    </>
  );
}

/**
 * Klasik Osmanlı selâtin camisi silüeti (Sultanahmet / Süleymaniye oranlarında):
 * payandalı kasnak üzerinde yarım küre ana kubbe ve alem, köşelerde ağırlık kuleleri,
 * iki yanda kademeli yarım kubbeler ve revak kubbeleri, üç şerefeli kalem minareler,
 * kurşun külahlar, serviler.
 */
function Mosque({ color }: { color: string }) {
  const BASE = 176;
  const minaret = (x: number, top: number, w: number, balconies: number[]) => (
    <>
      {/* kaide */}
      <Rect
        x={x - w / 2 - 2}
        y={BASE - 16}
        width={w + 4}
        height={16}
        fill={color}
      />
      {/* gövde (yukarı doğru hafif incelir) */}
      <Path
        d={`M${x - w / 2} ${BASE - 16} L${x - w / 2 + 0.6} ${top} L${x + w / 2 - 0.6} ${top} L${x + w / 2} ${BASE - 16} Z`}
        fill={color}
      />
      {/* kurşun külah ve alem */}
      <Path
        d={`M${x - w / 2 + 0.2} ${top} L${x} ${top - 25} L${x + w / 2 - 0.2} ${top} Z`}
        fill={color}
      />
      <Rect x={x - 0.5} y={top - 33} width={1} height={9} fill={color} />
      <Circle cx={x} cy={top - 29} r={1.3} fill={color} />
      {/* şerefeler: taşkın balkon ve altında mukarnas çıkması */}
      {balconies.map((y) => (
        <Path
          key={y}
          d={`M${x - w / 2 - 4} ${y} h${w + 8} v1.6 l-3 3.4 h${-(w + 2)} l-3 -3.4 Z`}
          fill={color}
        />
      ))}
    </>
  );
  const dome = (cx: number, base: number, r: number) => (
    <>
      <Path
        d={`M${cx - r} ${base} A${r} ${r * 0.92} 0 0 1 ${cx + r} ${base} Z`}
        fill={color}
      />
      <Rect
        x={cx - 0.4}
        y={base - r * 0.92 - 4}
        width={0.8}
        height={4.5}
        fill={color}
      />
    </>
  );
  const cypress = (x: number, base: number, h: number, w: number) => (
    <Path
      d={`M${x} ${base - h} C${x + w} ${base - h * 0.55} ${x + w} ${base} ${x} ${base} C${x - w} ${base} ${x - w} ${base - h * 0.55} ${x} ${base - h} Z`}
      fill={color}
    />
  );
  const drumButtresses = [] as number[];
  for (let x = 153; x <= 235; x += 8) drumButtresses.push(x);

  return (
    <>
      {/* serviler */}
      {cypress(16, 180, 50, 7)}
      {cypress(30, 182, 36, 6)}
      {cypress(374, 180, 50, 7)}
      {cypress(360, 182, 36, 6)}

      {/* minareler: dışta iki şerefeli, içte üç şerefeli ve daha uzun */}
      {minaret(56, 54, 5, [90, 122])}
      {minaret(334, 54, 5, [90, 122])}
      {minaret(80, 28, 5.5, [66, 96, 126])}
      {minaret(310, 28, 5.5, [66, 96, 126])}

      {/* alt revaklar ve revak kubbeleri */}
      <Rect x={96} y={140} width={198} height={BASE - 140} fill={color} />
      {dome(106, 141, 8)}
      {dome(124, 141, 8)}
      {dome(266, 141, 8)}
      {dome(284, 141, 8)}

      {/* ara kat ve kademeli yarım kubbeler */}
      <Rect x={112} y={122} width={166} height={20} fill={color} />
      {dome(124, 124, 9)}
      {dome(266, 124, 9)}
      <Path d="M153 102 C134 102 118 110 112 124 L153 124 Z" fill={color} />
      <Path d="M237 102 C256 102 272 110 278 124 L237 124 Z" fill={color} />

      {/* köşe ağırlık kuleleri */}
      <Rect x={144} y={86} width={7} height={22} fill={color} />
      {dome(147.5, 87, 4.6)}
      <Rect x={239} y={86} width={7} height={22} fill={color} />
      {dome(242.5, 87, 4.6)}

      {/* kubbeyi taşıyan gövde ve payandalı kasnak */}
      <Rect x={150} y={104} width={90} height={22} fill={color} />
      <Rect x={150} y={96} width={90} height={12} fill={color} />
      {drumButtresses.map((x) => (
        <Rect key={x} x={x} y={92} width={2.4} height={5} fill={color} />
      ))}

      {/* ana kubbe ve alem */}
      <Path
        d="M149 98 C149 68 170 52 195 52 C220 52 241 68 241 98 Z"
        fill={color}
      />
      <Rect x={194.4} y={35} width={1.2} height={18} fill={color} />
      <Circle cx={195} cy={47} r={1.9} fill={color} />
      <Circle cx={195} cy={42} r={1.4} fill={color} />
      <Path
        d="M195 29.5 A3.6 3.6 0 1 0 195 36.7 A2.6 3.6 0 1 1 195 29.5 Z"
        fill={color}
      />
    </>
  );
}
