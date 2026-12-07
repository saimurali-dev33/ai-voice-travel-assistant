import { useEffect } from 'react';
import { type DimensionValue } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function Skeleton({ width = '100%', height = 16, r = radius.sm }: { width?: DimensionValue; height?: number; r?: number }) {
  const c = useTheme(); const o = useSharedValue(0.4);
  useEffect(() => { o.value = withRepeat(withTiming(0.9, { duration: 900 }), -1, true); }, [o]);
  const st = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View accessibilityElementsHidden style={[{ width, height, borderRadius: r, backgroundColor: c.surfaceAlt }, st]} />;
}
