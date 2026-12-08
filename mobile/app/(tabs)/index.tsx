import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CATEGORIES } from '@/constants/categories';
import { LinearGradient } from 'expo-linear-gradient';
import { minTouch, palette, radius, spacing } from '@/constants/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { FAMOUS, famousToPlace } from '@/constants/famous';
import { FamousHero } from '@/features/home/FamousHero';
import { Carousel } from '@/features/home/Carousel';
import { SectionHeader } from '@/features/home/SectionHeader';
import { WeatherCard } from '@/features/place/WeatherCard';
import { PlaceMap } from '@/features/map/PlaceMap';
import { SearchBar } from '@/features/search/SearchBar';
import { LanguageSelector } from '@/components/LanguageSheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Logo } from '@/components/ui/Logo';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Icon } from '@/components/ui/Icon';
import { ErrorState } from '@/components/ui/StateViews';
import { greetingKey } from '@/hooks/useGreeting';
import { useAsync } from '@/hooks/useAsync';
import { useLocation } from '@/hooks/useLocation';
import { useTheme } from '@/hooks/useTheme';
import { distanceKm } from '@/services/location';
import { placesApi } from '@/services/places';
import { openPlace } from '@/services/navigation';
import { useSettings } from '@/store/settings';
import { usePlaces } from '@/store/places';
import { PlaceRow } from '@/features/search/PlaceRow';

export default function Home() {
  const { t } = useTranslation(); const c = useTheme(); const lang = useSettings((s) => s.language);
  const { coords, permission, request, locating } = useLocation();
  const recent = usePlaces((s) => s.recent);

  // Rounded to ~1 km so repeat visits hit the same server/CDN cache entry; distances are recomputed from the exact position.
  const grid = coords ? { lat: +coords.lat.toFixed(2), lon: +coords.lon.toFixed(2) } : null;
  const nearby = useAsync((sig) => (grid ? placesApi.nearby(grid, { lang, radius: 3000, group: 'history' }, sig).then((r) => r.results.slice(0, 12).map((p) => (coords ? { ...p, distanceKm: distanceKm(coords, p) } : p))) : Promise.resolve([])), [grid?.lat, grid?.lon, lang], grid ? `nearby:${grid.lat},${grid.lon}:${lang}` : null);
  const popular = useAsync((sig) => placesApi.popular(lang, sig).then((r) => r.results), [lang], `popular:${lang}`);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxxl, gap: spacing.xl }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}><Logo size={34} /><Text variant="heading" style={{ fontFamily: 'Fraunces_600SemiBold' }}>{t('app.name')}</Text></View>
            <LanguageSelector />
          </View>
          <View>
            <Text variant="hero">{t(greetingKey())}</Text>
            <Text muted>{t('home.subtitle')}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
            <View style={{ flex: 1 }}><SearchBar onPress={() => router.push('/search')} /></View>
            <Pressable accessibilityRole="button" accessibilityLabel={t('home.useLocation')} onPress={() => (coords ? router.push('/nearby') : request())}
              style={{ width: minTouch + 8, height: minTouch + 8, borderRadius: radius.pill, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={locating ? 'hourglass' : 'locate'} color={c.textOnAccent} />
            </Pressable>
          </View>
          {coords && <WeatherCard at={coords} />}
        </View>

        <Animated.View entering={FadeInDown.duration(500)}>
          <SectionHeader title={t('home.famous')} />
          <FamousHero />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(500)} style={{ paddingHorizontal: spacing.lg }}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('trip.banner')} onPress={() => router.push('/trip')}>
            <LinearGradient colors={[palette.purple, palette.blueDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.lg, padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Icon name="sparkles" size={28} color="#fff" />
              <View style={{ flex: 1 }}><Text variant="heading" color="#fff">{t('trip.banner')}</Text><Text variant="caption" color="rgba(255,255,255,0.9)">{t('trip.bannerBody')}</Text></View>
              <Icon name="chevron-forward" color="#fff" />
            </LinearGradient>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
         <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
          {[
            { icon: 'flag' as const, title: t('journey.title'), sub: t('journey.homeBody'), onPress: () => router.push('/journey') },
            { icon: 'briefcase' as const, title: t('toolkit.title'), sub: t('home.toolsBody'), onPress: () => router.push('/toolkit') },
            { icon: 'shuffle' as const, title: t('home.surprise'), sub: t('home.surpriseBody'), onPress: () => openPlace(famousToPlace(FAMOUS[Math.floor(Math.random() * FAMOUS.length)])) },
          ].map((q) => (
            <Pressable key={q.title} accessibilityRole="button" accessibilityLabel={q.title} onPress={q.onPress}
              style={({ pressed }) => ({ width: 160, backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, padding: spacing.md, gap: 4, opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}><Icon name={q.icon} size={20} color={c.primary} /></View>
              <Text variant="bodyStrong" numberOfLines={1}>{q.title}</Text>
              <Text variant="caption" muted numberOfLines={2}>{q.sub}</Text>
            </Pressable>
          ))}
         </ScrollView>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).duration(500)} style={{ paddingHorizontal: spacing.lg }}>
          {coords ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('home.mapPreview')} onPress={() => router.push('/search')}>
              <View pointerEvents="none"><PlaceMap places={nearby.data ?? []} user={coords} center={coords} interactive={false} style={{ height: 170, borderRadius: radius.lg }} /></View>
            </Pressable>
          ) : (
            <View style={{ height: 170, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg }}>
              <Text muted style={{ textAlign: 'center' }}>{permission === 'denied' ? t('nearby.locationOffBody') : t('home.locationNeeded')}</Text>
              <Button label={t('home.enableLocation')} icon="locate" onPress={request} variant="secondary" />
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          <SectionHeader title={t('home.categories')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
            {CATEGORIES.map((cat) => <Chip key={cat.id} icon={cat.icon} label={t(`categories.${cat.id}`)} onPress={() => router.push({ pathname: '/nearby', params: { group: cat.id } })} />)}
          </ScrollView>
        </Animated.View>

        {coords && (
          <Animated.View entering={FadeInDown.delay(260).duration(500)}>
            <SectionHeader title={t('home.nearby')} />
            {nearby.error ? <ErrorState error={nearby.error} onRetry={nearby.reload} /> :
              !nearby.loading && !nearby.data?.length ? <Text muted style={{ paddingHorizontal: spacing.lg }}>{t('home.noNearby')}</Text> :
              <Carousel places={nearby.data ?? []} loading={nearby.loading && !nearby.data} enrich />}
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(320).duration(500)}>
          <SectionHeader title={t('home.popular')} />
          {popular.error ? <ErrorState error={popular.error} onRetry={popular.reload} /> : <Carousel places={popular.data ?? []} loading={popular.loading && !popular.data} />}
        </Animated.View>

        {recent.length > 0 && (
          <View style={{ paddingHorizontal: spacing.lg }}>
            <Text variant="title" style={{ marginBottom: spacing.sm }} accessibilityRole="header">{t('home.recent')}</Text>
            {recent.slice(0, 4).map((r) => <PlaceRow key={r.place.id} place={r.place} onPress={() => openPlace(r.place)} />)}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
