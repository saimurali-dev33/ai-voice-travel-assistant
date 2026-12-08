import { useMemo, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FAMOUS, famousToPlace } from '@/constants/famous';
import { spacing } from '@/constants/theme';
import { PlaceMap } from '@/features/map/PlaceMap';
import { PlacePreview } from '@/features/place/PlacePreview';
import { PlaceRow } from '@/features/search/PlaceRow';
import { SearchBar } from '@/features/search/SearchBar';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { EmptyState, ErrorState } from '@/components/ui/StateViews';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import { useLocation } from '@/hooks/useLocation';
import { distanceKm } from '@/services/location';
import { openPlace } from '@/services/navigation';
import { placesApi } from '@/services/places';
import { useSettings } from '@/store/settings';
import { usePlaces } from '@/store/places';
import type { Place } from '@/types';

export default function SearchScreen() {
  const { t } = useTranslation(); const lang = useSettings((s) => s.language);
  const { coords } = useLocation();
  const [q, setQ] = useState(''); const [view, setView] = useState<'list' | 'map'>('list'); const [selected, setSelected] = useState<Place | null>(null);
  const dq = useDebounce(q.trim(), 200);
  const searching = dq.length >= 2;

  const search = useAsync(searching ? (sig) => placesApi.search(dq, lang, coords, sig).then((r) => r.results) : null, [dq, lang, searching], searching ? `search:${lang}:${dq.toLowerCase()}` : null);
  const nearby = useAsync(!searching && coords ? (sig) => placesApi.nearby(coords, { lang, radius: 2000 }, sig).then((r) => r.results) : null, [searching, coords?.lat.toFixed(2), coords?.lon.toFixed(2), lang]);

  // Instant local matches (famous, saved, recent) appear while the network search is still running.
  const saved = usePlaces((st) => st.saved); const recent = usePlaces((st) => st.recent);
  const local = useMemo(() => {
    const n = q.trim().toLowerCase(); if (n.length < 2) return [] as Place[];
    const pool: Place[] = [...saved.map((r) => r.place), ...recent.map((r) => r.place), ...FAMOUS.map(famousToPlace)];
    const seen = new Set<string>();
    return pool.filter((p) => (`${p.name} ${p.address}`.toLowerCase().includes(n)) && !seen.has(p.name.toLowerCase()) && !!seen.add(p.name.toLowerCase())).slice(0, 5);
  }, [q, saved, recent]);

  const raw = searching ? search.data : nearby.data;
  const places = useMemo(() => {
    const net = raw ?? [];
    const merged = searching ? [...local, ...net.filter((p) => !local.some((l) => l.name.toLowerCase() === p.name.toLowerCase()))] : net;
    return merged.map((p) => (p.distanceKm == null && coords ? { ...p, distanceKm: distanceKm(coords, p) } : p));
  }, [raw, coords, local, searching]);
  const state = searching ? search : nearby;
  const showSkeleton = state.loading && !places.length;

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          <SearchBar value={q} onChangeText={(s) => { setQ(s); setSelected(null); }} placeholder={t('search.placeholder')} />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Chip label={t('search.list')} icon="list" selected={view === 'list'} onPress={() => setView('list')} />
            <Chip label={t('search.map')} icon="map" selected={view === 'map'} onPress={() => setView('map')} />
          </View>
        </View>

        {showSkeleton ? (
          <View style={{ padding: spacing.lg, gap: spacing.lg }}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={52} r={14} />)}</View>
        ) : state.error && !places.length ? <ErrorState error={state.error} onRetry={state.reload} /> :
        !places.length ? (
          searching ? <EmptyState icon="search-outline" title={t('search.noResults', { query: dq })} body={t('search.noResultsHint')} /> : <EmptyState icon="compass-outline" title={t('search.startTyping')} />
        ) : view === 'list' ? (
          <FlatList data={places} keyExtractor={(p) => p.id} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl }}
            ListHeaderComponent={!searching ? <Text variant="label" muted style={{ marginBottom: spacing.sm }}>{t('search.nearbyPlaces').toUpperCase()}</Text> : undefined}
            renderItem={({ item }) => <PlaceRow place={item} onPress={() => openPlace(item)} />} />
        ) : (
          <View style={{ flex: 1 }}>
            <PlaceMap places={places} user={coords} selectedId={selected?.id} onSelect={setSelected} style={{ flex: 1 }} />
            {selected && <View style={{ position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg }}><PlacePreview place={selected} /></View>}
          </View>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}
