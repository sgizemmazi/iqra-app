import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { RingState } from '../ringState';

type Props = {
  ring: RingState;
  disk: string;
  knobStroke: string;
  size?: number;
};

/** Ortadaki geri sayım halkası. */
export function CountdownRing({ ring, disk, knobStroke, size = 210 }: Props) {
  const stroke = 8;
  const r = size / 2 - stroke - 3;
  const c = size / 2;
  const circumference = 2 * Math.PI * r;
  const angle = 2 * Math.PI * ring.progress - Math.PI / 2;
  const inset = 22;

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${ring.top} ${ring.main} ${ring.bottom}`}>
      <Svg width={size} height={size}>
        <Circle cx={c} cy={c} r={r} fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth={stroke} />
        <Circle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - ring.progress)}
          transform={`rotate(-90 ${c} ${c})`}
        />
        {ring.knob && (
          <Circle
            cx={c + r * Math.cos(angle)}
            cy={c + r * Math.sin(angle)}
            r={8}
            fill="#FFFFFF"
            stroke={knobStroke}
            strokeWidth={3}
          />
        )}
      </Svg>
      <View
        style={{
          position: 'absolute',
          top: inset,
          left: inset,
          right: inset,
          bottom: inset,
          borderRadius: size,
          backgroundColor: disk,
        }}
        className="items-center justify-center gap-0.5 px-2">
        <Text className="text-center font-medium text-sm text-white">{ring.top}</Text>
        <Text
          className={`text-center text-white ${ring.isCountdown ? 'font-bold text-[34px]' : 'font-bold text-[28px]'}`}
          style={{ fontVariant: ['tabular-nums'] }}>
          {ring.main}
        </Text>
        <Text className="text-center font-medium text-sm text-white">{ring.bottom}</Text>
      </View>
    </View>
  );
}
