import Svg, { Circle, Path } from 'react-native-svg';

import type { PrayerKey } from '../prayerTimes';

/**
 * Vakit şeridindeki küçük resimler. Safir ailesinde: gece çelik mavisi,
 * gündüz buz mavisi — renk değil, aydınlık farkı anlatır.
 */
export function PrayerGlyph({ prayer, ink, size = 28 }: { prayer: PrayerKey; ink: string; size?: number }) {
  const line = { stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const night = '#5B7BB0';
  const dusk = '#8BA8D4';
  const day = '#BBD3EE';
  const noon = '#9EC2F5';

  return (
    <Svg width={size} height={Math.round((size * 40) / 44)} viewBox="0 0 44 40" fill="none">
      {(prayer === 'imsak' || prayer === 'yatsi') && (
        <>
          <Path d="M24 6a12 12 0 1 0 10 18A10 10 0 0 1 24 6z" fill={night} {...line} />
          <Path d="M34 8l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill={dusk} {...line} strokeWidth={1.2} />
          <Path d="M37 20l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z" fill={dusk} {...line} strokeWidth={1} />
        </>
      )}
      {(prayer === 'gunes' || prayer === 'aksam') && (
        <>
          <Path d="M12 30a10 10 0 0 1 20 0z" fill={prayer === 'gunes' ? day : dusk} {...line} />
          <Path d="M22 12v4M10 18l3 3M34 18l-3 3M6 30h32M12 35h20" {...line} />
        </>
      )}
      {prayer === 'ogle' && (
        <>
          <Circle cx={22} cy={20} r={8} fill={noon} {...line} />
          <Path d="M22 4v4M22 32v4M6 20h4M34 20h4M10.5 8.5l2.8 2.8M30.7 28.7l2.8 2.8M33.5 8.5l-2.8 2.8M13.3 28.7l-2.8 2.8" {...line} />
        </>
      )}
      {prayer === 'ikindi' && (
        <>
          <Circle cx={22} cy={18} r={9} fill={day} {...line} />
          <Path d="M4 24h36M10 29h24M16 34h12M22 4v3M9 9l2 2M35 9l-2 2" {...line} />
        </>
      )}
    </Svg>
  );
}
