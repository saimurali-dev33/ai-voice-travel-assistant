import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { radius, shadow, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatDistance } from '@/services/format';
import { openGuide, openPlace } from '@/services/navigation';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import type { Place } from '@/types';

/** Floating card shown when a marker is tapped. */
export function PlacePreview({ place }: { place: Place }) {
  const { t } = useTranslation(); const c = useTheme(); const dist = formatDistance(place.distanceKm, t);
  return (
    <View style={[{ backgroundColor: c.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: c.border }, shadow.card]}>
      <View>
        <Text variant="heading" numberOfLines={1}>{place.name}</Text>
        <Text variant="caption" muted numberOfLines={2}>{[place.category, place.address, dist].filter(Boolean).join(' · ')}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button label={t('place.viewDetails')} variant="secondary" onPress={() => openPlace(place)} style={{ flex: 1, paddingHorizontal: spacing.md }} />
        <Button label={t('place.askAI')} icon="mic" onPress={() => openGuide(place)} style={{ flex: 1, paddingHorizontal: spacing.md }} />
      </View>
    </View>
  );
}
