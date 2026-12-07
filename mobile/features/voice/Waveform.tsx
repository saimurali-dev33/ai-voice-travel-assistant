import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import type { VoiceState } from '@/types';
import { palette } from '@/constants/theme';

const BARS = 21;
function Bar({ i, state }: { i: number; state: VoiceState }) {
  const h = useSharedValue(0.12);
  useEffect(() => {
    cancelAnimation(h);
    if (state === 'idle') { h.value = withTiming(0.12, { duration: 300 }); return; }
    const mid = 1 - Math.abs(i - (BARS - 1) / 2) / (BARS / 2);
    const peak = state === 'thinking' ? 0.35 : 0.35 + 0.65 * mid * (0.6 + 0.4 * ((i * 37) % 10) / 10);
    const dur = state === 'thinking' ? 700 : 260 + ((i * 53) % 220);
    h.value = withDelay((i * 40) % 300, withRepeat(withTiming(peak, { duration: dur, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [state, i, h]);
  const st = useAnimatedStyle(() => ({ height: 8 + h.value * 64 }));
  return <Animated.View style={[{ width: 4, borderRadius: 2, backgroundColor: state === 'speaking' ? palette.purple : palette.blue }, st]} />;
}

export function Waveform({ state }: { state: VoiceState }) {
  return (
    <View accessibilityElementsHidden style={{ height: 80, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
      {Array.from({ length: BARS }, (_, i) => <Bar key={i} i={i} state={state} />)}
    </View>
  );
}
