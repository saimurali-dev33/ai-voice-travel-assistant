import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { palette } from '@/constants/theme';
import { Icon } from '@/components/ui/Icon';
import type { VoiceState } from '@/types';

export function MicButton({ state, onPress, label }: { state: VoiceState; onPress: () => void; label: string }) {
  const pulse = useSharedValue(1);
  useEffect(() => { pulse.value = state === 'listening' ? withRepeat(withTiming(1.18, { duration: 700 }), -1, true) : withTiming(1, { duration: 200 }); }, [state, pulse]);
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }], opacity: state === 'listening' ? 0.35 : 0 }));
  const icon = state === 'listening' ? 'stop' : state === 'speaking' ? 'hand-left' : state === 'thinking' ? 'close' : 'mic';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); onPress(); }}
      style={{ width: 96, height: 96, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: 96, height: 96, borderRadius: 48, backgroundColor: palette.purple }, ring]} />
      <Animated.View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: palette.purple, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={34} color={palette.ink} />
      </Animated.View>
    </Pressable>
  );
}
