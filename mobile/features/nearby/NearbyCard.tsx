import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { usePlaceImage } from '@/hooks/usePlaceImage';
import { formatDistance } from '@/services/format';
import { openDirections, openGuide, openPlace } from '@/services/navigation';
import { PlaceImage } from '@/components/PlaceImage';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import type { Place } from '@/types';

export function NearbyCard({ place, enrich }: { place: Place; enrich: boolean }) {
  const { t } = useTranslation(); const c = useTheme(); const info = usePlaceImage(place, enrich); const dist = formatDistance(place.distanceKm, t);
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, overflow: 'hidden' }}>
      <Pressable accessibilityRole="button" accessibilityLabel={place.name} onPress={() => openPlace(place)} style={{ flexDirection: 'row' }}>
        <PlaceImage uri={info.imageUrl} style={{ width: 112, minHeight: 112 }} label={place.name} />
        <View style={{ flex: 1, padding: spacing.md, gap: 2 }}>
          <Text variant="bodyStrong" numberOfLines={2}>{place.name}</Text>
          <Text variant="caption" color={c.secondary}>{[place.category, dist].filter(Boolean).join(' · ')}</Text>
          {info.summary ? <Text variant="caption" muted numberOfLines={3}>{info.summary}</Text> : null}
        </View>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: spacing.sm, padding: spacing.md, paddingTop: 0 }}>
        <Button label={t('place.directions')} icon="navigate" variant="secondary" onPress={() => openDirections(place)} style={{ flex: 1, paddingHorizontal: spacing.sm }} />
        <Button label={t('place.askAI')} icon="mic" onPress={() => openGuide(place)} style={{ flex: 1, paddingHorizontal: spacing.sm }} />
      </View>
    </View>
  );
}
