import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { palette } from '@/constants/theme';

/** ExploreMate mark: compass ring with a voice-wave needle. */
export function Logo({ size = 96 }: { size?: number }) {
  return (
    <View accessibilityRole="image" accessibilityLabel="ExploreMate AI logo">
      <Svg width={size} height={size} viewBox="0 0 96 96">
        <Circle cx="48" cy="48" r="44" fill="none" stroke={palette.amber} strokeWidth="4" />
        <Circle cx="48" cy="48" r="34" fill="none" stroke={palette.teal} strokeWidth="2" strokeDasharray="3 6" />
        <Path d="M48 18 L58 48 L48 78 L38 48 Z" fill={palette.amber} />
        <Path d="M48 18 L58 48 L48 48 Z" fill={palette.amberSoft} />
        <Circle cx="48" cy="48" r="4" fill={palette.navy900} />
      </Svg>
    </View>
  );
}
