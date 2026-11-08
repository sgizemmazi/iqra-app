import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  /** Telefonun baktığı yön; bilinmiyorsa null (kadran kuzeyi yukarı gösterir) */
  heading: number | null;
  /** Kıble açısı (kuzeyden saat yönünde) */
  qibla: number;
  aligned: boolean;
  size: number;
};

const DIRS = [
  { a: 0, t: 'K' },
  { a: 90, t: 'D' },
  { a: 180, t: 'G' },
  { a: 270, t: 'B' },
];

/**
 * Pusula kadranı telefonla birlikte döner; Kâbe işareti kadranın üzerinde kıble açısında durur.
 * Üstteki sabit ok telefonun baktığı yönü gösterir: Kâbe oka gelince kıbleye dönülmüş olur.
 */
export function QiblaCompass({ heading, qibla, aligned, size }: Props) {
  const { colors } = useTheme();
  const rotation = useRef(new Animated.Value(0)).current;
  const unwrapped = useRef(0);

  // 359° → 1° geçişinde kadranın ters yönde tam tur atmaması için açıyı "açarak" izle
  useEffect(() => {
    if (heading == null) return;
    const target = -heading;
    const current = unwrapped.current;
    const delta = ((((target - current) % 360) + 540) % 360) - 180;
    unwrapped.current = current + delta;
    Animated.timing(rotation, {
      toValue: unwrapped.current,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [heading, rotation]);

  const spin = rotation.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'], extrapolate: 'extend' });
  const c = size / 2;
  const r = c - 14;
  const ink = colors.text;
  const accent = aligned ? colors.accent : colors.label;

  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  const pos = (deg: number, radius: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: c + radius * Math.cos(a), y: c + radius * Math.sin(a) };
  };
  const kaaba = pos(qibla, r - 46);

  return (
    <View style={{ width: size, height: size + 26 }} className="items-center">
      {/* sabit yön oku (telefonun üst kenarı) */}
      <Svg width={28} height={22} style={{ marginBottom: 4 }}>
        <Path d="M14 22 L2 2 L26 2 Z" fill={accent} />
      </Svg>

      <Animated.View style={{ width: size, height: size, transform: [{ rotate: spin }] }}>
        <Svg width={size} height={size}>
          <Circle cx={c} cy={c} r={r + 8} fill={colors.surface} stroke={colors.border} strokeWidth={1} />
          <Circle cx={c} cy={c} r={r - 34} fill="none" stroke={colors.divider} strokeWidth={1} />

          {ticks.map((d) => {
            const major = d % 30 === 0;
            const a = pos(d, r);
            const b = pos(d, r - (major ? 12 : 6));
            return (
              <Line key={d} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={ink} strokeOpacity={major ? 0.7 : 0.3} strokeWidth={major ? 2 : 1} />
            );
          })}

          {DIRS.map((d) => {
            const p = pos(d.a, r - 26);
            return (
              <SvgText
                key={d.t}
                x={p.x}
                y={p.y + 6}
                fontSize={17}
                fontFamily="Poppins_600SemiBold"
                fontWeight="600"
                textAnchor="middle"
                fill={d.t === 'K' ? '#C2402F' : ink}>
                {d.t}
              </SvgText>
            );
          })}

          {/* merkezden Kâbe'ye çizgi */}
          <Line x1={c} y1={c} x2={kaaba.x} y2={kaaba.y} stroke={accent} strokeWidth={3} strokeLinecap="round" strokeDasharray="2 7" />
          <Circle cx={c} cy={c} r={6} fill={accent} />

          {/* Kâbe */}
          <G transform={`translate(${kaaba.x - 15} ${kaaba.y - 15})`}>
            <Circle cx={15} cy={15} r={22} fill={accent} opacity={aligned ? 0.22 : 0.12} />
            <Rect x={3} y={5} width={24} height={22} rx={2} fill="#151515" />
            <Rect x={3} y={10} width={24} height={4} fill="#C9A24A" />
            <Rect x={12} y={19} width={6} height={8} rx={1} fill="#C9A24A" />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
}
