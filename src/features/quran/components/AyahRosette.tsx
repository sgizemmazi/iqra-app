import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';

import { arabicNumber } from '../data';

const PETALS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return { x: 20 + Math.cos(a) * 15, y: 20 + Math.sin(a) * 15 };
});

/** Türk mushaflarındaki dolgulu turuncu ayet gülü (metin içinde satır içi kullanılır). */
export const AyahRosette = memo(function AyahRosette({ ayah, size, color }: { ayah: number; size: number; color: string }) {
  const label = arabicNumber(ayah);
  const fs = label.length > 2 ? 14 : label.length > 1 ? 17 : 20;
  return (
    <View accessible accessibilityLabel={`${ayah}. ayet`} style={{ width: size, height: size, marginHorizontal: size * 0.12, transform: [{ translateY: size * 0.18 }] }}>
      <Svg width={size} height={size} viewBox="0 0 40 40">
        {PETALS.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={5} fill={color} />
        ))}
        <Circle cx={20} cy={20} r={15.5} fill={color} />
        <SvgText x={20} y={26.5} fontSize={fs} fontWeight="700" fill="#FFFFFF" textAnchor="middle">
          {label}
        </SvgText>
      </Svg>
    </View>
  );
});
