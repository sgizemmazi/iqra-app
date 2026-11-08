import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { SkyTheme } from '../skyThemes';

type Props = { theme: SkyTheme; width: number; height: number };

/** Gökyüzü, güneş/ay, kuşlar, dağlar ve cami silüeti. Tamamen dekoratif. */
export function SkyBackdrop({ theme, width, height }: Props) {
  const gid = useId().replace(/:/g, '');
  const groundH = (width * 190) / 390;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`sky${gid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.sky[0]} />
            <Stop offset="0.55" stopColor={theme.sky[1]} />
            <Stop offset="1" stopColor={theme.sky[2]} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill={`url(#sky${gid})`} />
        <Orb kind={theme.orb} width={width} height={height} />
        {theme.birds && <Birds color={theme.near} width={width} top={height * 0.5} />}
      </Svg>

      <Svg
        width={width}
        height={groundH}
        viewBox="0 0 390 190"
        style={{ position: 'absolute', left: 0, bottom: 0 }}>
        <Path d="M0 92 L48 64 L96 82 L160 48 L222 76 L280 50 L340 74 L390 58 L390 190 L0 190 Z" fill={theme.far} opacity={0.55} />
        <Path d="M0 118 Q60 92 120 112 T240 104 T390 98 L390 190 L0 190 Z" fill={theme.mid} opacity={0.8} />
        <Mosque color={theme.near} />
      </Svg>
    </View>
  );
}

function Orb({ kind, width, height }: { kind: SkyTheme['orb']; width: number; height: number }) {
  if (kind === 'moon') {
    const cx = 60;
    const cy = height * 0.2;
    const r = 20;
    return (
      <Path
        d={`M ${cx} ${cy - r} A ${r} ${r} 0 1 0 ${cx} ${cy + r} A ${r * 0.72} ${r} 0 1 1 ${cx} ${cy - r} Z`}
        fill="#F2F0FF"
        opacity={0.95}
      />
    );
  }
  const high = kind === 'sun-high';
  const cx = width - (high ? 68 : 82);
  const cy = high ? height * 0.2 : height * 0.6;
  return (
    <>
      <Circle cx={cx} cy={cy} r={48} fill="#FFF0D7" opacity={0.12} />
      <Circle cx={cx} cy={cy} r={38} fill="#FFF0D7" opacity={0.2} />
      <Circle cx={cx} cy={cy} r={28} fill="#FFF0D7" opacity={0.85} />
    </>
  );
}

function Birds({ color, width, top }: { color: string; width: number; top: number }) {
  const bird = (x: number, y: number, s: number) =>
    `M${x} ${y} q${4 * s} ${-4 * s} ${8 * s} 0 q${4 * s} ${-4 * s} ${8 * s} 0`;
  return (
    <>
      <Path d={bird(60, top + 60, 1.2)} stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
      <Path d={bird(86, top + 44, 1)} stroke={color} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.6} />
      <Path d={bird(width - 90, top + 6, 1.2)} stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
      <Path d={bird(width - 62, top + 18, 1)} stroke={color} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.6} />
    </>
  );
}

function Mosque({ color }: { color: string }) {
  return (
    <>
      {/* yan minareler */}
      <Rect x={38} y={104} width={5} height={86} fill={color} />
      <Path d="M38 104 L40.5 88 L43 104 Z" fill={color} />
      <Rect x={35.5} y={124} width={10} height={2.5} fill={color} />
      <Rect x={347} y={104} width={5} height={86} fill={color} />
      <Path d="M347 104 L349.5 88 L352 104 Z" fill={color} />
      <Rect x={344.5} y={124} width={10} height={2.5} fill={color} />
      {/* küçük yan yapılar */}
      <Rect x={54} y={150} width={44} height={40} fill={color} />
      <Path d="M58 152 C58 130 94 130 94 152 Z" fill={color} />
      <Rect x={292} y={150} width={44} height={40} fill={color} />
      <Path d="M296 152 C296 130 332 130 332 152 Z" fill={color} />
      {/* ana minareler */}
      <Rect x={86} y={46} width={8} height={144} fill={color} />
      <Path d="M86 46 L90 20 L94 46 Z" fill={color} />
      <Rect x={82.5} y={76} width={15} height={3} fill={color} />
      <Rect x={82.5} y={106} width={15} height={3} fill={color} />
      <Rect x={296} y={46} width={8} height={144} fill={color} />
      <Path d="M296 46 L300 20 L304 46 Z" fill={color} />
      <Rect x={292.5} y={76} width={15} height={3} fill={color} />
      <Rect x={292.5} y={106} width={15} height={3} fill={color} />
      {/* gövde ve kubbeler */}
      <Rect x={100} y={128} width={190} height={62} fill={color} />
      <Path d="M104 132 C104 100 156 100 156 132 Z" fill={color} />
      <Path d="M234 132 C234 100 286 100 286 132 Z" fill={color} />
      <Path d="M133 130 C133 64 257 64 257 130 Z" fill={color} />
      <Rect x={194} y={58} width={2} height={24} fill={color} />
      <Circle cx={195} cy={56} r={3} fill={color} />
      <Rect x={0} y={182} width={390} height={8} fill={color} />
    </>
  );
}
