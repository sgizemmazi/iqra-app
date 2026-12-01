import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

type Props = {
  /** Telefonun baktığı yön; bilinmiyorsa null (kadran kuzeyi yukarı gösterir) */
  heading: number | null;
  /** Kıble açısı (kuzeyden saat yönünde) */
  qibla: number;
  aligned: boolean;
  size: number;
};

const useNativeDriver = Platform.OS !== 'web';
/** Kıbleye dönülünce halka ve ibre altın rengine döner */
const ALIGNED = '#DCC28A';
const DIRS = [
  { a: 0, t: 'K' },
  { a: 90, t: 'D' },
  { a: 180, t: 'G' },
  { a: 270, t: 'B' },
];

/**
 * Gökyüzünün üstünde yarı saydam pusula. Kadran telefonla döner; Kâbe işareti kıble açısında
 * durur, üstteki ok telefonun baktığı yönü gösterir. Kıbleye dönülünce kadran yeşil parlar.
 */
export function QiblaCompass({ heading, qibla, aligned, size }: Props) {
  const rotation = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(aligned ? 1 : 0)).current;
  const unwrapped = useRef(0);

  // 359° → 1° geçişinde kadranın ters yönde tam tur atmaması için açıyı "açarak" izle
  useEffect(() => {
    if (heading == null) return;
    const delta = ((((-heading - unwrapped.current) % 360) + 540) % 360) - 180;
    unwrapped.current += delta;
    Animated.timing(rotation, {
      toValue: unwrapped.current,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver,
    }).start();
  }, [heading, rotation]);

  useEffect(() => {
    Animated.timing(glow, { toValue: aligned ? 1 : 0, duration: 350, useNativeDriver }).start();
  }, [aligned, glow]);

  const spin = rotation.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'], extrapolate: 'extend' });
  const c = size / 2;
  const r = c - 18;
  const pos = (deg: number, radius: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: c + radius * Math.cos(a), y: c + radius * Math.sin(a) };
  };
  const kaaba = pos(qibla, r - 52);
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

  return (
    <View style={{ width: size, alignItems: 'center' }}>
      {/* telefonun yönünü gösteren sabit ok */}
      <View style={{ height: 30, justifyContent: 'flex-end' }}>
        <Svg width={30} height={24}>
          <Path d="M15 24 L3 3 Q15 8 27 3 Z" fill={aligned ? ALIGNED : '#FFFFFF'} />
        </Svg>
      </View>

      <View style={{ width: size, height: size }}>
        {/* kıbleye dönülünce yeşil hale */}
        <Animated.View style={{ position: 'absolute', inset: 0, opacity: glow }}>
          <Svg width={size} height={size}>
            <Defs>
              <RadialGradient id="qiblaGlow" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0.78" stopColor={ALIGNED} stopOpacity={0} />
                <Stop offset="0.9" stopColor={ALIGNED} stopOpacity={0.45} />
                <Stop offset="1" stopColor={ALIGNED} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={c} cy={c} r={c} fill="url(#qiblaGlow)" />
          </Svg>
        </Animated.View>

        <Animated.View style={{ position: 'absolute', inset: 0, transform: [{ rotate: spin }] }}>
          <Svg width={size} height={size}>
            <Circle cx={c} cy={c} r={r + 6} fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.45)" strokeWidth={1.5} />
            <Circle cx={c} cy={c} r={r - 40} fill="rgba(10,10,40,0.18)" stroke="rgba(255,255,255,0.18)" strokeWidth={1} />

            {ticks.map((d) => {
              const major = d % 30 === 0;
              const a = pos(d, r);
              const b = pos(d, r - (major ? 13 : 6));
              return (
                <Line
                  key={d}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#FFFFFF"
                  strokeOpacity={major ? 0.9 : 0.45}
                  strokeWidth={major ? 2 : 1}
                  strokeLinecap="round"
                />
              );
            })}

            {DIRS.map((d) => {
              const p = pos(d.a, r - 28);
              return (
                <SvgText
                  key={d.t}
                  x={p.x}
                  y={p.y + 6}
                  fontSize={18}
                  fontFamily="Poppins_600SemiBold"
                  fontWeight="600"
                  textAnchor="middle"
                  fill={d.t === 'K' ? '#FF9C8A' : '#FFFFFF'}>
                  {d.t}
                </SvgText>
              );
            })}

            {/* merkezden Kâbe'ye */}
            <Line
              x1={c}
              y1={c}
              x2={kaaba.x}
              y2={kaaba.y}
              stroke={aligned ? ALIGNED : '#FFFFFF'}
              strokeOpacity={0.85}
              strokeWidth={3}
              strokeLinecap="round"
              strokeDasharray="1 8"
            />
            <Circle cx={c} cy={c} r={7} fill="#FFFFFF" />
            <Circle cx={c} cy={c} r={3} fill="rgba(10,10,40,0.5)" />

            {/* Kâbe */}
            <G transform={`translate(${kaaba.x - 17} ${kaaba.y - 17})`}>
              <Circle cx={17} cy={17} r={26} fill={aligned ? ALIGNED : '#FFFFFF'} opacity={aligned ? 0.35 : 0.18} />
              <Rect x={4} y={6} width={26} height={24} rx={2.5} fill="#141414" />
              <Rect x={4} y={11.5} width={26} height={4} fill="#D4AC55" />
              <Rect x={14} y={21} width={6} height={9} rx={1} fill="#D4AC55" />
            </G>
          </Svg>
        </Animated.View>
      </View>
    </View>
  );
}
