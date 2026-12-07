import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Redirect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { palette } from '@/constants/theme';
import { Logo } from '@/components/ui/Logo';
import { Text } from '@/components/ui/Text';
import { useSettings } from '@/store/settings';
import { usePlaces } from '@/store/places';

/** Animated opening screen. Always dark (brand moment) regardless of theme. */
export default function Splash() {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const { hydrated, onboarded } = useSettings();
  const [minElapsed, setMinElapsed] = useState(false);
  const scale = useSharedValue(0.8); const fade = useSharedValue(0); const textFade = useSharedValue(0); const glow = useSharedValue(0.5); const bar = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(withTiming(1.04, { duration: 650, easing: Easing.out(Easing.cubic) }), withTiming(1, { duration: 250 }));
    fade.value = withTiming(1, { duration: 500 });
    textFade.value = withDelay(450, withTiming(1, { duration: 600 }));
    glow.value = withRepeat(withSequence(withTiming(1, { duration: 1400 }), withTiming(0.55, { duration: 1400 })), -1);
    bar.value = withDelay(300, withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.cubic) }));
    const id = setTimeout(() => setMinElapsed(true), 2000);
    return () => clearTimeout(id);
  }, [scale, fade, textFade, glow, bar]);
  useEffect(() => { if (hydrated) usePlaces.getState().hydrateFromCloud(); }, [hydrated]);

  const logo = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ scale: scale.value }] }));
  const halo = useAnimatedStyle(() => ({ opacity: glow.value * fade.value, transform: [{ scale: 0.9 + glow.value * 0.18 }] }));
  const txt = useAnimatedStyle(() => ({ opacity: textFade.value, transform: [{ translateY: (1 - textFade.value) * 12 }] }));
  const barStyle = useAnimatedStyle(() => ({ width: `${bar.value * 100}%` }));

  if (hydrated && minElapsed) return <Redirect href={onboarded ? '/(tabs)' : '/onboarding'} />;

  const logoSize = Math.min(width * 0.72, 300);
  return (
    <LinearGradient colors={['#000728', '#050B2E', '#141B4D']} locations={[0, 0.55, 1]} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      {/* soft purple/blue halo behind the mark */}
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: logoSize * 1.5, height: logoSize * 1.5, borderRadius: logoSize, top: height * 0.5 - logoSize * 1.05, backgroundColor: 'rgba(99,102,241,0.18)' }, halo]} />
      <Animated.View style={logo}><Logo size={logoSize} /></Animated.View>
      <Animated.View style={[{ alignItems: 'center', gap: 8, marginTop: 8, paddingHorizontal: 32 }, txt]}>
        <Text variant="hero" color={palette.white} style={{ fontSize: 44, lineHeight: 52, letterSpacing: 0.5 }}>{t('app.name')}</Text>
        <Text color={palette.lavender} style={{ textAlign: 'center', fontSize: 17 }}>{t('app.tagline')}</Text>
      </Animated.View>
      <View style={{ position: 'absolute', bottom: 64, width: 120, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' }} accessibilityElementsHidden>
        <Animated.View style={[{ height: 4, borderRadius: 2, backgroundColor: palette.blue }, barStyle]} />
      </View>
    </LinearGradient>
  );
}
