import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { radius, shadow, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatDistance } from '@/services/format';
import { PlaceImage } from '@/components/PlaceImage';
import { Text } from '@/components/ui/Text';
import type { Place } from '@/types';

/** Photo-forward card for horizontal carousels (popular / nearby). */
export function PlaceCard({ place, onPress, width = 220 }: { place: Place; onPress: () => void; width?: number }) {
  const { t } = useTranslation(); const c = useTheme(); const dist = formatDistance(place.distanceKm, t);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${place.name}. ${place.category}. ${dist ?? ''}`} onPress={onPress}
      style={({ pressed }) => [{ width, height: 260, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: c.border, opacity: pressed ? 0.92 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }, shadow.card]}>
      <PlaceImage uri={place.imageUrl} style={{ flex: 1 }} />
      <LinearGradient colors={['transparent', 'rgba(7,14,28,0.92)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: spacing.lg, paddingTop: 60 }}>
        <Text variant="heading" color="#fff" numberOfLines={2}>{place.name}</Text>
        <Text variant="caption" color="rgba(255,255,255,0.82)" numberOfLines={1}>{[place.category, dist].filter(Boolean).join(' · ') || place.address}</Text>
      </LinearGradient>
    </Pressable>
  );
}
