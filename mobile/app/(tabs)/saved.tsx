import { useState } from 'react';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '@/constants/theme';
import { PlaceImage } from '@/components/PlaceImage';
import { Chip } from '@/components/ui/Chip';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { EmptyState } from '@/components/ui/StateViews';
import { useTheme } from '@/hooks/useTheme';
import { CollectionSheet } from '@/features/saved/CollectionSheet';
import { router } from 'expo-router';
import { openGuide, openPlace } from '@/services/navigation';
import { usePlaces } from '@/store/places';
import { useConversations } from '@/store/conversations';
import { useTrips } from '@/store/trips';
import type { Place } from '@/types';

export default function Saved() {
  const { t } = useTranslation(); const c = useTheme();
  const [tab, setTab] = useState<'saved' | 'recent' | 'trips'>('saved'); const [col, setCol] = useState<string | null>(null); const [sheet, setSheet] = useState<{ placeId: string | null } | null>(null);
  const collections = usePlaces((s) => s.collections); const delCol = usePlaces((s) => s.deleteCollection);
  const trips = useTrips((s) => s.trips); const delTrip = useTrips((s) => s.remove);
  const activeCol = collections.find((x) => x.id === col);
  const saved = usePlaces((s) => s.saved); const recent = usePlaces((s) => s.recent); const remove = usePlaces((s) => s.removeSaved);
  const convos = useConversations((s) => s.byPlace);
  const items: Place[] = (tab === 'saved' ? saved : recent).map((r) => r.place).filter((p) => tab !== 'saved' || !activeCol || activeCol.placeIds.includes(p.id));

  return (
    <Screen>
      <View style={{ padding: spacing.lg, gap: spacing.md }}>
        <Text variant="hero" accessibilityRole="header">{t('saved.title')}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Chip label={t('saved.saved')} icon="bookmark" selected={tab === 'saved'} onPress={() => setTab('saved')} />
          <Chip label={t('saved.recent')} icon="time" selected={tab === 'recent'} onPress={() => setTab('recent')} />
          <Chip label={t('trip.myTrips')} icon="map" selected={tab === 'trips'} onPress={() => setTab('trips')} />
        </View>
        {tab === 'saved' && (
          <FlatList horizontal data={[{ id: '', name: t('saved.all') }, ...collections]} keyExtractor={(x) => x.id || 'all'} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}
            renderItem={({ item }) => (
              <Pressable onPress={() => setCol(item.id || null)} onLongPress={() => item.id && Alert.alert(item.name, t('saved.deleteCollectionConfirm'), [{ text: t('common.cancel'), style: 'cancel' }, { text: t('saved.deleteCollection'), style: 'destructive', onPress: () => { delCol(item.id); if (col === item.id) setCol(null); } }])} accessibilityRole="button" accessibilityLabel={item.name}>
                <View pointerEvents="none"><Chip label={item.name} icon={item.id ? 'folder' : 'albums'} selected={(col ?? '') === item.id} /></View>
              </Pressable>
            )}
            ListFooterComponent={<Chip label={t('saved.newCollection')} icon="add" onPress={() => setSheet({ placeId: null })} />} />
        )}
      </View>
      {tab === 'trips' ? (
        !trips.length ? <EmptyState icon="map-outline" title={t('trip.noTrips')} body={t('trip.noTripsBody')} action={{ label: t('trip.banner'), onPress: () => router.push('/trip') }} /> : (
          <FlatList data={trips} keyExtractor={(x) => x.id} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
            renderItem={({ item }) => (
              <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, flexDirection: 'row', alignItems: 'center' }}>
                <Pressable accessibilityRole="button" accessibilityLabel={item.plan.title} onPress={() => router.push({ pathname: '/trip', params: { id: item.id } })} style={{ flex: 1, padding: spacing.lg, gap: 2 }}>
                  <Text variant="caption" color={c.secondary}>{`${item.plan.destination} · ${item.plan.days_count} ${t('trip.daysUnit')}`}</Text>
                  <Text variant="bodyStrong" numberOfLines={2}>{item.plan.title}</Text>
                </Pressable>
                <IconButton icon="trash-outline" label={t('trip.delete')} filled={false} onPress={() => delTrip(item.id)} color={c.danger} />
              </View>
            )} />
        )
      ) : !items.length ? (
        <EmptyState icon={tab === 'saved' ? 'bookmark-outline' : 'time-outline'} title={tab === 'saved' ? (activeCol ? t('saved.emptyCollection') : t('saved.empty')) : t('saved.recentEmpty')} body={tab === 'saved' ? (activeCol ? t('saved.emptyCollectionBody') : t('saved.emptyBody')) : undefined} />
      ) : (
        <FlatList data={items} keyExtractor={(p) => p.id} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
          renderItem={({ item }) => (
            <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, overflow: 'hidden', flexDirection: 'row', alignItems: 'center' }}>
              <Pressable accessibilityRole="button" accessibilityLabel={item.name} onPress={() => openPlace(item)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <PlaceImage uri={item.imageUrl} style={{ width: 84, height: 84 }} />
                <View style={{ flex: 1, paddingVertical: spacing.sm }}>
                  <Text variant="bodyStrong" numberOfLines={1}>{item.name}</Text>
                  <Text variant="caption" muted numberOfLines={1}>{item.address || item.category}</Text>
                </View>
              </Pressable>
              <View style={{ flexDirection: 'row', paddingRight: spacing.sm }}>
                <IconButton icon={convos[item.id]?.length ? 'chatbubbles' : 'mic'} label={t('saved.reopen')} filled={false} onPress={() => openGuide(item)} color={c.primary} />
                {tab === 'saved' && <IconButton icon="folder-open-outline" label={t('saved.addTo')} filled={false} onPress={() => setSheet({ placeId: item.id })} color={c.secondary} />}
                {tab === 'saved' && <IconButton icon="trash-outline" label={t('saved.remove')} filled={false} onPress={() => remove(item.id)} color={c.danger} />}
              </View>
            </View>
          )} />
      )}
      <CollectionSheet open={!!sheet} placeId={sheet?.placeId ?? null} onClose={() => setSheet(null)} />
    </Screen>
  );
}
