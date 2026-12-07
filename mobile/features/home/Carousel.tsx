import { FlatList, View } from 'react-native';
import { spacing } from '@/constants/theme';
import { Skeleton } from '@/components/ui/Skeleton';
import { PlaceCard } from '@/features/place/PlaceCard';
import { openPlace } from '@/services/navigation';
import { usePlaceImage } from '@/hooks/usePlaceImage';
import type { Place } from '@/types';

function Item({ place, enrich }: { place: Place; enrich: boolean }) {
  const info = usePlaceImage(place, enrich);
  return <PlaceCard place={{ ...place, imageUrl: place.imageUrl ?? info.imageUrl }} onPress={() => openPlace(place)} />;
}

export function Carousel({ places, loading, enrich = false }: { places: Place[]; loading?: boolean; enrich?: boolean }) {
  if (loading) return <View style={{ flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg }}>{[0, 1].map((i) => <Skeleton key={i} width={220} height={260} r={22} />)}</View>;
  return (
    <FlatList horizontal data={places} keyExtractor={(p) => p.id} showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}
      renderItem={({ item, index }) => <Item place={item} enrich={enrich && index < 8} />} />
  );
}
