import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { RingState } from '../ringState';
import { RING_DISK } from '../skyThemes';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const STEPS = 72;

type Props = {
  ring: RingState;
  size?: number;
};

/**
 * Ortadaki geri sayım halkası. Vakit kartı değişince yay ve nokta yeni yerine akarak geçer,
 * yazılar da kısa bir geçişle yenilenir.
 */
export function CountdownRing({ ring, size = 210 }: Props) {
  const stroke = 8;
  const r = size / 2 - stroke - 3;
  const c = size / 2;
  const circumference = 2 * Math.PI * r;
  const inset = Math.round(size * 0.105);

  const progress = useRef(new Animated.Value(ring.progress)).current;
  const knobOpacity = useRef(new Animated.Value(ring.knob ? 1 : 0)).current;
  const textOpacity = useRef(new Animated.Value(1)).current;
  const lastTop = useRef(ring.top);

  // Saniyelik ilerleme anında yazılır; yalnızca başka vakit seçilince (büyük sıçrama) akar.
  // Böylece halka sürekli animasyon çalıştırıp kaydırmayı yavaşlatmaz.
  const shown = useRef(ring.progress);
  useEffect(() => {
    const jump = Math.abs(ring.progress - shown.current) > 0.02;
    shown.current = ring.progress;
    if (!jump) {
      progress.setValue(ring.progress);
      return;
    }
    Animated.timing(progress, {
      toValue: ring.progress,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [ring.progress, progress]);

  useEffect(() => {
    Animated.timing(knobOpacity, {
      toValue: ring.knob ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [ring.knob, knobOpacity]);

  // Başlık değişince (başka vakit seçildi) yazıyı yumuşakça yenile
  useEffect(() => {
    if (lastTop.current === ring.top) return;
    lastTop.current = ring.top;
    textOpacity.setValue(0.15);
    Animated.timing(textOpacity, { toValue: 1, duration: 350, useNativeDriver: false }).start();
  }, [ring.top, textOpacity]);

  // Nokta, yay boyunca hareket etsin diye çember üzerindeki noktalara eşlenir
  const { cx, cy } = useMemo(() => {
    const input = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
    const ang = (t: number) => 2 * Math.PI * t - Math.PI / 2;
    return {
      cx: progress.interpolate({ inputRange: input, outputRange: input.map((t) => c + r * Math.cos(ang(t))) }),
      cy: progress.interpolate({ inputRange: input, outputRange: input.map((t) => c + r * Math.sin(ang(t))) }),
    };
  }, [progress, c, r]);

  const dashOffset = progress.interpolate({ inputRange: [0, 1], outputRange: [circumference, 0] });

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${ring.top} ${ring.main} ${ring.bottom}`}>
      <Svg width={size} height={size}>
        <Circle cx={c} cy={c} r={r} fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth={stroke} />
        <AnimatedCircle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${c} ${c})`}
        />
        <AnimatedCircle cx={cx} cy={cy} r={8} fill="#FFFFFF" stroke="rgba(20,16,60,0.35)" strokeWidth={3} opacity={knobOpacity} />
      </Svg>
      <View
        style={{
          position: 'absolute',
          top: inset,
          left: inset,
          right: inset,
          bottom: inset,
          borderRadius: size,
          backgroundColor: RING_DISK,
        }}
        className="items-center justify-center px-2">
        <Animated.View style={{ opacity: textOpacity, alignItems: 'center', gap: 2 }}>
        <Text className="text-center font-medium text-sm text-white">{ring.top}</Text>
        <Text
          className="text-center font-bold text-white"
          style={{ fontVariant: ['tabular-nums'], fontSize: Math.round(size * (ring.isCountdown ? 0.162 : 0.133)) }}>
          {ring.main}
        </Text>
        <Text className="text-center font-medium text-sm text-white">{ring.bottom}</Text>
        </Animated.View>
      </View>
    </View>
  );
}
