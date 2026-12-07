import { useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';
import { CATEGORIES } from '@/constants/categories';
import { spacing } from '@/constants/theme';
import { NearbyCard } from '@/features/nearby/NearbyCard';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { EmptyState, ErrorState } from '@/components/ui/StateViews';
import { useAsync } from '@/hooks/useAsync';
import { useLocation } from '@/hooks/useLocation';
import { placesApi } from '@/services/places';
import { useSettings } from '@/store/settings';

export default function Nearby() {
  const { t } = useTranslation(); const lang = useSettings((s) => s.language);
  const params = useLocalSearchParams<{ group?: string }>();
  const [group, setGroup] = useState<string>(params.group ?? 'all');
  const { coords, permission, request } = useLocation();
  const [lastParam, setLastParam] = useState(params.group);
  if (params.group !== lastParam) { setLastParam(params.group); setGroup(params.group ?? 'all'); }

  const res = useAsync(coords ? (sig) => placesApi.nearby(coords, { lang, group: group === 'all' ? undefined : group, radius: 3000 }, sig).then((r) => r.results) : null, [coords?.lat.toFixed(2), coords?.lon.toFixed(2), group, lang]);

  return (
    <Screen>
      <View style={{ padding: spacing.lg, gap: spacing.xs }}>
        <Text variant="hero" accessibilityRole="header">{t('nearby.title')}</Text>
        <Text muted>{t('nearby.subtitle')}</Text>
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: spacing.md }}>
          <Chip label={t('nearby.all')} selected={group === 'all'} onPress={() => setGroup('all')} />
          {CATEGORIES.map((c) => <Chip key={c.id} icon={c.icon} label={t(`categories.${c.id}`)} selected={group === c.id} onPress={() => setGroup(c.id)} />)}
        </ScrollView>
      </View>
      {!coords ? (
        <EmptyState icon="location-outline" title={t('nearby.locationOff')} body={t('nearby.locationOffBody')}
          action={permission === 'denied' ? { label: t('common.openSettings'), onPress: () => Linking.openSettings() } : { label: t('permissions.allow'), onPress: request }} />
      ) : res.loading ? (
        <View style={{ padding: spacing.lg, gap: spacing.md }}>{[0, 1, 2].map((i) => <Skeleton key={i} height={170} r={22} />)}</View>
      ) : res.error ? <ErrorState error={res.error} onRetry={res.reload} /> :
      !res.data?.length ? <EmptyState icon="leaf-outline" title={t('nearby.empty')} /> : (
        <FlatList data={res.data} keyExtractor={(p) => p.id} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
          renderItem={({ item, index }) => <NearbyCard place={item} enrich={index < 8} />} />
      )}
    </Screen>
  );
}
