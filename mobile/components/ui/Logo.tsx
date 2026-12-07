import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { palette } from '@/constants/theme';

/** Same geometry as assets/branding/mark.svg (the launcher icon): amber map pin, voice wave, teal orbit. */
const PIN = 'M512 806 C 512 806 307 628 307 462 A205 205 0 0 1 717 462 C 717 628 512 806 512 806 Z';
const BARS: [number, number][] = [[388, 110], [450, 230], [512, 310], [574, 200], [636, 90]];

export function Logo({ size = 96, ring }: { size?: number; ring?: boolean }) {
  const showRing = ring ?? size >= 64; // the orbit is too thin to read at small sizes
  return (
    <View accessibilityRole="image" accessibilityLabel="ExploreMate AI logo">
      <Svg width={size} height={size} viewBox="0 0 1024 1024">
        <Defs>
          <LinearGradient id="pin" x1="0.2" y1="0" x2="0.8" y2="1">
            <Stop offset="0" stopColor={palette.amberSoft} />
            <Stop offset="1" stopColor={palette.amber} />
          </LinearGradient>
        </Defs>
        {showRing && (<>
          <Circle cx="512" cy="512" r="388" fill="none" stroke={palette.teal} strokeOpacity={0.5} strokeWidth="14" />
          <Circle cx="768" cy="236" r="36" fill={palette.teal} />
        </>)}
        {showRing && <Ellipse cx="512" cy="838" rx="130" ry="26" fill="#000" fillOpacity={0.32} />}
        <Path d={PIN} fill="url(#pin)" />
        {BARS.map(([x, h]) => <Rect key={x} x={x - 20} y={462 - h / 2} width="40" height={h} rx="20" fill={palette.navy900} />)}
      </Svg>
    </View>
  );
}
