import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** Sûre numarası için sekiz köşeli yıldız (Rub el-Hizb) rozeti. */
export function NumberStar({ n, color, textColor, size = 40 }: { n: number; color: string; textColor: string; size?: number }) {
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute' }}>
        <Path d="M10 10h20v20H10z" fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
        <Path d="M20 5.86L34.14 20 20 34.14 5.86 20z" fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      </Svg>
      <Text className="font-semibold text-[12px]" style={{ color: textColor, fontVariant: ['tabular-nums'] }}>
        {n}
      </Text>
    </View>
  );
}
