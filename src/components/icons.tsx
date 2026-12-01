import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Alt menü ikonları. `filled` seçili sekme içindir: dolu şekil, iç detaylar `cutout`
 * (menü zemini) rengiyle oyulur.
 */
type IconProps = { color: ColorValue; size?: number; filled?: boolean; cutout?: ColorValue };

const line = (color: ColorValue) => ({
  fill: 'none',
  stroke: color,
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

/** Vakitler: kubbeli cami ve yanında minare */
export function MosqueIcon({ color, size = 24, filled, cutout = '#fff' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {filled ? (
        <>
          <Path d="M6 20.5v-6.8h12v6.8z" fill={color} />
          <Path d="M7 13.7a5 5 0 0 1 10 0z" fill={color} />
          <Path d="M10.4 20.5v-2.6a1.6 1.6 0 0 1 3.2 0v2.6z" fill={cutout} />
          <Path d="M19.6 20.5V9.5l1-2 1 2v11z" fill={color} />
        </>
      ) : (
        <>
          <Path d="M6 20.5v-6.8h12v6.8" {...line(color)} />
          <Path d="M7 13.7a5 5 0 0 1 10 0" {...line(color)} />
          <Path d="M10.4 20.5v-2.6a1.6 1.6 0 0 1 3.2 0v2.6" {...line(color)} />
          <Path d="M20.6 20.5V8.5" {...line(color)} />
        </>
      )}
      <Path d="M12 8.7V6M2.5 20.5h19.5" {...line(color)} />
    </Svg>
  );
}

/** Kur'an: açık kitap */
export function BookIcon({ color, size = 24, filled }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {filled ? (
        <>
          <Path d="M3 5.5C5.5 4.5 8.5 4.5 11.2 5.7v13.8C8.5 18.4 5.5 18.4 3 19.2z" fill={color} />
          <Path d="M21 5.5c-2.5-1-5.5-1-8.2.2v13.8c2.7-1.1 5.7-1.1 8.2-.3z" fill={color} />
        </>
      ) : (
        <>
          <Path d="M3 5.5C5.5 4.5 8.5 4.5 12 6c3.5-1.5 6.5-1.5 9-.5v13c-2.5-1-5.5-1-9 .5-3.5-1.5-6.5-1.5-9-.5z" {...line(color)} />
          <Path d="M12 6v13.5" {...line(color)} />
        </>
      )}
    </Svg>
  );
}

/** Hafızlık: onaylı yer imi */
export function BookmarkCheckIcon({ color, size = 24, filled, cutout = '#fff' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {filled ? (
        <>
          <Path d="M5.5 4.5A1.5 1.5 0 0 1 7 3h10a1.5 1.5 0 0 1 1.5 1.5V21l-6.5-4.2L5.5 21z" fill={color} />
          <Path d="M9 10l2 2 4-4" {...line(cutout)} strokeWidth={2} />
        </>
      ) : (
        <>
          <Path d="M5.5 4.5A1.5 1.5 0 0 1 7 3h10a1.5 1.5 0 0 1 1.5 1.5V21l-6.5-4.2L5.5 21z" {...line(color)} />
          <Path d="M9 10l2 2 4-4" {...line(color)} />
        </>
      )}
    </Svg>
  );
}

/** Zikir: tesbih (sekiz tane ve imame) */
export function BeadsIcon({ color, size = 24, filled }: IconProps) {
  const beads = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 8 - Math.PI / 2 + Math.PI / 8;
    return { x: 12 + 6.6 * Math.cos(a), y: 9.6 + 6.6 * Math.sin(a) };
  });
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {beads.map((b, i) =>
        filled ? (
          <Circle key={i} cx={b.x} cy={b.y} r={2.05} fill={color} />
        ) : (
          <Circle key={i} cx={b.x} cy={b.y} r={1.6} fill="none" stroke={color} strokeWidth={1.4} />
        ),
      )}
      <Path d="M12 16.4v3.2M10.3 21.2h3.4" {...line(color)} strokeWidth={filled ? 2.2 : 1.8} />
    </Svg>
  );
}

/** Hadis: yazılı sayfa */
export function ScrollIcon({ color, size = 24, filled, cutout = '#fff' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {filled ? (
        <>
          <Path d="M6.5 3h8.3L19 7.2V19.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3z" fill={color} />
          <Path d="M8.5 11.5h7M8.5 15.5h7M8.5 7.5h3" {...line(cutout)} />
        </>
      ) : (
        <>
          <Path d="M6.5 3h8.3L19 7.2V19.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3z" {...line(color)} />
          <Path d="M8.5 11.5h7M8.5 15.5h7M8.5 7.5h3" {...line(color)} />
        </>
      )}
    </Svg>
  );
}

/** Eski adla kullanılan yerler için */
export const ClockIcon = MosqueIcon;
