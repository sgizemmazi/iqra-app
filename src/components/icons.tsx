import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

type IconProps = { color: ColorValue; size?: number };

const base = (size: number, color: ColorValue) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export function ClockIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5l3 2" />
    </Svg>
  );
}

export function BookIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Path d="M3 5.5C5.5 4.5 8.5 4.5 12 6c3.5-1.5 6.5-1.5 9-.5v13c-2.5-1-5.5-1-9 .5-3.5-1.5-6.5-1.5-9-.5z" />
      <Path d="M12 6v13.5" />
    </Svg>
  );
}

export function BookmarkCheckIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Path d="M6 3h12v18l-6-4-6 4z" />
      <Path d="M9 10l2 2 4-4" />
    </Svg>
  );
}

export function BeadsIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Circle cx={12} cy={10} r={7} strokeDasharray="0.1 3.6" strokeWidth={3} />
      <Path d="M12 17v4" />
    </Svg>
  );
}

export function ScrollIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg {...base(size, color)}>
      <Path d="M6 3h9l4 4v14H6z" />
      <Path d="M9 11h7M9 15h7M9 7h3" />
    </Svg>
  );
}
