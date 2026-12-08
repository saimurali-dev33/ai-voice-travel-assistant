import { useEffect } from 'react';
import { Linking, Pressable, ScrollView, Share, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, spacing } from '@/constants/theme';
import { WeatherCard } from '@/features/place/WeatherCard';
import { PlaceMap } from '@/features/map/PlaceMap';
import { PlaceRow } from '@/features/search/PlaceRow';
import { PlaceImage } from '@/components/PlaceImage';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, ErrorState } from '@/components/ui/StateViews';
import { useAsync } from '@/hooks/useAsync';
import { useLocation } from '@/hooks/useLocation';
import { useResolvedPlace } from '@/hooks/useResolvedPlace';
import { useTheme } from '@/hooks/useTheme';
import { distanceKm } from '@/services/location';
import { formatDistance } from '@/services/format';
import { openDirections, openGuide, openPlace } from '@/services/navigation';
import { placesApi } from '@/services/places';
import { useSettings } from '@/store/settings';
import { usePlaces } from '@/store/places';
import { useJourney } from '@/store/journey';
import type { Place } from '@/types';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={{ gap: spacing.sm }}><Text variant="title" accessibilityRole="header">{title}</Text>{children}</View>;
}

export default function PlaceDetails() {
  const { t } = useTranslation(); const c = useTheme(); const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>(); const lang = useSettings((s) => s.language);
  const place = useResolvedPlace(id); const { coords } = useLocation();
  const saved = usePlaces((s) => (place ? s.saved.some((r) => r.place.id === place.id) : false));
  const toggleSaved = usePlaces((s) => s.toggleSaved);
  const visited = useJourney((s) => (place ? s.visited.some((v) => v.place.id === place.id) : false)); const toggleVisited = useJourney((s) => s.toggleVisited);

  const details = useAsync(place ? (sig) => placesApi.details(place.id, lang, place, sig).then((r) => r.place) : null, [place?.id, lang], place ? `details:${place.id}:${lang}` : null);
  const around = useAsync(place ? (sig) => placesApi.nearby({ lat: place.lat, lon: place.lon }, { lang, radius: 1500 }, sig).then((r) => r.results.filter((p) => p.id !== place.id)) : null, [place?.id, lang]);

  useEffect(() => { if (place) usePlaces.getState().addRecent(place); }, [place?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!place) return <Screen><EmptyState title={t('errors.notFound')} action={{ label: t('common.back'), onPress: () => router.back() }} /></Screen>;
  const d = details.data; const image = d?.imageUrl ?? place.imageUrl;
  const dist = formatDistance(coords ? distanceKm(coords, place) : null, t);
  const withDist = (list: Place[]) => list.map((p) => ({ ...p, distanceKm: coords ? distanceKm(coords, p) : p.distanceKm }));
  const food = withDist((around.data ?? []).filter((p) => p.categoryGroup === 'food')).slice(0, 5);
  const attractions = withDist((around.data ?? []).filter((p) => p.categoryGroup !== 'food')).slice(0, 5);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 340 }}>
          <PlaceImage uri={image} style={{ flex: 1 }} label={place.name} />
          <LinearGradient colors={['rgba(7,14,28,0.5)', 'transparent', c.background]} locations={[0, 0.45, 1]} style={{ position: 'absolute', inset: 0 }} />
        </View>
        <View style={{ paddingHorizontal: spacing.lg, gap: spacing.xl, marginTop: -60 }}>
          <View style={{ gap: spacing.xs }}>
            <Text variant="hero" accessibilityRole="header">{place.name}</Text>
            <Text muted>{place.address || place.category}</Text>
            {dist && <Text variant="caption" color={c.secondary}>{dist}</Text>}
          </View>

          <WeatherCard at={place} />
          <PlaceMap places={[place]} user={coords} center={place} interactive={false} zoom={15} style={{ height: 170, borderRadius: radius.lg }} />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button label={t('place.directions')} icon="navigate" variant="secondary" onPress={() => openDirections(place)} style={{ flex: 1 }} />
            <Button label={saved ? t('place.saved') : t('place.save')} icon={saved ? 'bookmark' : 'bookmark-outline'} variant={saved ? 'primary' : 'secondary'} onPress={() => toggleSaved(place)} style={{ flex: 1 }} />
          </View>

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button label={t('trip.planHere')} icon="map-outline" variant="secondary" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/trip', params: { dest: place.name, lat: String(place.lat), lon: String(place.lon) } })} />
            <Button label={visited ? t('journey.visitedBtn') : t('journey.markVisited')} icon={visited ? 'checkmark-circle' : 'flag-outline'} variant={visited ? 'primary' : 'secondary'} style={{ flex: 1 }} onPress={() => toggleVisited(place)} />
          </View>

          {details.loading ? <View style={{ gap: spacing.sm }}><Skeleton height={18} /><Skeleton height={18} width="90%" /><Skeleton height={18} width="70%" /></View> :
           details.error ? <ErrorState error={details.error} onRetry={details.reload} /> : d && (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name={d.grounded ? 'shield-checkmark' : 'alert-circle-outline'} size={18} color={d.grounded ? c.secondary : c.textMuted} />
                <Text variant="caption" muted>{d.grounded ? t('place.verified') : t('place.unverified')}</Text>
              </View>
              {d.intro ? <Section title={t('place.intro')}><Text>{d.intro}</Text></Section> : <Text muted>{t('place.noInfo')}</Text>}
              {d.history ? <Section title={t('place.history')}><Text>{d.history}</Text></Section> : null}
              {d.facts.length > 0 && (
                <Section title={t('place.facts')}>
                  {d.facts.map((f, i) => <View key={i} style={{ flexDirection: 'row', gap: spacing.sm }}><Icon name="sparkles" size={16} color={c.primary} /><Text style={{ flex: 1 }}>{f}</Text></View>)}
                </Section>
              )}
              {d.sources.length > 0 && (
                <Section title={t('place.sources')}>
                  {d.sources.map((s) => <Pressable key={s.url} accessibilityRole="link" onPress={() => Linking.openURL(s.url)} style={{ minHeight: 44, justifyContent: 'center' }}><Text color={c.secondary}>{s.title}</Text></Pressable>)}
                </Section>
              )}
            </>
          )}

          {attractions.length > 0 && <Section title={t('place.nearby')}>{attractions.map((p) => <PlaceRow key={p.id} place={p} onPress={() => openPlace(p)} />)}</Section>}
          {food.length > 0 && <Section title={t('place.food')}>{food.map((p) => <PlaceRow key={p.id} place={p} onPress={() => openPlace(p)} />)}</Section>}
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.lg }}><IconButton icon="chevron-back" label={t('common.back')} onPress={() => router.back()} /></View>
      <View style={{ position: 'absolute', top: insets.top + spacing.sm, right: spacing.lg }}>
        <IconButton icon="share-social-outline" label={t('place.share')} onPress={() => Share.share({ message: `${place.name}${place.address ? ` — ${place.address}` : ''}\nhttps://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}\n— shared from TripZen` }).catch(() => {})} />
      </View>
      <LinearGradient colors={['transparent', c.background]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: insets.bottom + spacing.md }}>
        <Button label={t('place.startGuide')} icon="mic" onPress={() => openGuide(place)} />
      </LinearGradient>
    </View>
  );
}
