import Svg, { Circle, Defs, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';
import { StyleSheet } from 'react-native';

/** Scalable decorative layers; all labels and controls remain native elements. */
export function HomeBackdrop() {
  return <Svg pointerEvents="none" width="100%" height="100%" viewBox="0 0 400 330" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
    <Defs>
      <LinearGradient id="sky" x2="0%" y2="100%"><Stop stopColor="#062b3c"/><Stop offset=".68" stopColor="#164453"/><Stop offset="1" stopColor="#051922"/></LinearGradient>
      <LinearGradient id="gold" x2="100%" y2="100%"><Stop stopColor="#f7dfab"/><Stop offset=".45" stopColor="#70614a"/><Stop offset=".7" stopColor="#edca8d"/><Stop offset="1" stopColor="#486a72"/></LinearGradient>
      <LinearGradient id="sand" x2="0%" y2="100%"><Stop stopColor="#306273"/><Stop offset="1" stopColor="#00131e"/></LinearGradient>
      <Pattern id="lattice" width="36" height="36" patternUnits="userSpaceOnUse"><Path d="M18 0l5 11 13 7-13 6-5 12-6-12L0 18l12-7z M0 0l36 36M36 0L0 36" fill="none" stroke="#68949b" strokeWidth=".65"/></Pattern>
    </Defs>
    <Rect width="400" height="330" fill="url(#sky)"/>
    <Rect width="400" height="330" fill="url(#lattice)" opacity=".25"/>
    <Path d="M22 330V164Q22 71 136 71Q137 44 180 18L200 2 220 18Q263 44 264 71Q378 71 378 164V330" fill="#062432" stroke="url(#gold)" strokeWidth="7"/>
    <Path d="M30 330V164Q30 80 140 79Q147 48 200 12Q253 48 260 79Q370 80 370 164V330" fill="url(#sky)" stroke="#b9975e" strokeWidth=".8"/>
    <Circle cx="323" cy="264" r="18" fill="#f9d99b"/>
    <Path d="M0 283Q49 250 105 283T211 288T315 268T400 280V330H0Z" fill="url(#sand)"/>
    <Path d="M0 292Q70 273 137 306T270 299T400 291V330H0Z" fill="#05202c"/>
    <Path d="M0 315Q100 293 190 319T400 311V330H0Z" fill="#001520"/>
    <Path d="M204 39a10 10 0 1 0 8 14 9 9 0 0 1-8-14" fill="#ffe5b2"/>
  </Svg>;
}
