import { Pressable, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { FAMOUS, famousToPlace, type Famous } from '@/constants/famous';
import { palette, radius, spacing } from '@/constants/theme';
import { Text } from '@/components/ui/Text';
import { openPlace } from '@/services/navigation';

const GAP = spacing.md;

function Card({ f, i, x, w, h }: { f: Famous; i: number; x: SharedValue<number>; w: number; h: number }) {
  const step = w + GAP;
  const card = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(x.value, [(i - 1) * step, i * step, (i + 1) * step], [0.92, 1, 0.92], Extrapolation.CLAMP) }],
    opacity: interpolate(x.value, [(i - 1) * step, i * step, (i + 1) * step], [0.75, 1, 0.75], Extrapolation.CLAMP),
  }));
  // Parallax: the photo drifts slower than the card as you scroll.
  const photo = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(x.value, [(i - 1) * step, i * step, (i + 1) * step], [-w * 0.18, 0, w * 0.18], Extrapolation.CLAMP) }, { scale: 1.3 }],
  }));
  return (
    <Animated.View style={[{ width: w, height: h, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: palette.navy700 }, card]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${f.name}, ${f.region}`} onPress={() => openPlace(famousToPlace(f))} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.92 : 1 })}>
        <Animated.View style={[{ ...{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 } }, photo]}>
          <Image source={f.image} style={{ flex: 1 }} contentFit="cover" />
        </Animated.View>
        <LinearGradient colors={['transparent', 'rgba(5,8,22,0.92)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: spacing.lg, paddingTop: 90 }}>
          <Text variant="caption" color={palette.lavender} style={{ letterSpacing: 1 }}>{f.region.toUpperCase()}</Text>
          <Text variant="title" color="#fff" style={{ fontFamily: 'Fraunces_600SemiBold' }}>{f.name}</Text>
          <Text variant="caption" color="rgba(255,255,255,0.85)" numberOfLines={2}>{f.blurb}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

/** Instant, offline hero carousel of famous places in India: snap-scrolling with parallax + scale. */
export function FamousHero() {
  const { width } = useWindowDimensions(); const x = useSharedValue(0);
  const w = Math.min(width * 0.74, 320), h = Math.round(w * 1.22), side = (width - w) / 2;
  const onScroll = useAnimatedScrollHandler((e) => { x.value = e.contentOffset.x; });
  return (
    <View style={{ height: h + 8 }}>
      <Animated.FlatList horizontal data={FAMOUS} keyExtractor={(f) => f.name} showsHorizontalScrollIndicator={false}
        snapToInterval={w + GAP} decelerationRate="fast" disableIntervalMomentum onScroll={onScroll} scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: side, gap: GAP }} initialNumToRender={3} windowSize={5}
        renderItem={({ item, index }) => <Card f={item} i={index} x={x} w={w} h={h} />} />
    </View>
  );
}
