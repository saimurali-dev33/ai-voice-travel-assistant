import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { minTouch, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatDistance } from '@/services/format';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { Place } from '@/types';

export function PlaceRow({ place, onPress }: { place: Place; onPress: () => void }) {
  const { t } = useTranslation(); const c = useTheme(); const dist = formatDistance(place.distanceKm, t);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${place.name}. ${place.address}. ${dist ?? ''}`} onPress={onPress}
      style={({ pressed }) => ({ minHeight: minTouch + 20, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, opacity: pressed ? 0.7 : 1 })}>
      <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}><Icon name="location" color={c.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" numberOfLines={1}>{place.name}</Text>
        <Text variant="caption" muted numberOfLines={1}>{place.address || place.category}</Text>
      </View>
      {dist && <Text variant="caption" color={c.secondary}>{dist}</Text>}
    </Pressable>
  );
}
