import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { palette } from '@/constants/theme';
import { Logo } from '@/components/ui/Logo';
import { Text } from '@/components/ui/Text';
import { useSettings } from '@/store/settings';
import { usePlaces } from '@/store/places';

/** Animated splash. Always dark-navy (brand moment) regardless of theme. */
export default function Splash() {
  const { t } = useTranslation();
  const { hydrated, onboarded } = useSettings();
  const [minElapsed, setMinElapsed] = useState(false);
  const scale = useSharedValue(0.7); const rot = useSharedValue(-25); const fade = useSharedValue(0); const textFade = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(withTiming(1.06, { duration: 700, easing: Easing.out(Easing.cubic) }), withTiming(1, { duration: 250 }));
    rot.value = withTiming(0, { duration: 900, easing: Easing.out(Easing.cubic) });
    fade.value = withTiming(1, { duration: 500 });
    textFade.value = withDelay(500, withTiming(1, { duration: 600 }));
    const id = setTimeout(() => setMinElapsed(true), 1800);
    return () => clearTimeout(id);
  }, [scale, rot, fade, textFade]);
  useEffect(() => { if (hydrated) usePlaces.getState().hydrateFromCloud(); }, [hydrated]);

  const logo = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ scale: scale.value }, { rotate: `${rot.value}deg` }] }));
  const txt = useAnimatedStyle(() => ({ opacity: textFade.value, transform: [{ translateY: (1 - textFade.value) * 10 }] }));

  if (hydrated && minElapsed) return <Redirect href={onboarded ? '/(tabs)' : '/onboarding'} />;
  return (
    <View style={{ flex: 1, backgroundColor: palette.navy900, alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <Animated.View style={logo}><Logo size={120} /></Animated.View>
      <Animated.View style={[{ alignItems: 'center', gap: 6 }, txt]}>
        <Text variant="hero" color="#fff">{t('app.name')}</Text>
        <Text color={palette.amberSoft}>{t('app.tagline')}</Text>
      </Animated.View>
    </View>
  );
}
