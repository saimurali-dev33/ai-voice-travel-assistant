import { useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '@/constants/theme';
import { PlaceImage } from '@/components/PlaceImage';
import { Chip } from '@/components/ui/Chip';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { EmptyState } from '@/components/ui/StateViews';
import { useTheme } from '@/hooks/useTheme';
import { openGuide, openPlace } from '@/services/navigation';
import { usePlaces } from '@/store/places';
import { useConversations } from '@/store/conversations';
import type { Place } from '@/types';

export default function Saved() {
  const { t } = useTranslation(); const c = useTheme();
  const [tab, setTab] = useState<'saved' | 'recent'>('saved');
  const saved = usePlaces((s) => s.saved); const recent = usePlaces((s) => s.recent); const remove = usePlaces((s) => s.removeSaved);
  const convos = useConversations((s) => s.byPlace);
  const items: Place[] = (tab === 'saved' ? saved : recent).map((r) => r.place);

  return (
    <Screen>
      <View style={{ padding: spacing.lg, gap: spacing.md }}>
        <Text variant="hero" accessibilityRole="header">{t('saved.title')}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Chip label={t('saved.saved')} icon="bookmark" selected={tab === 'saved'} onPress={() => setTab('saved')} />
          <Chip label={t('saved.recent')} icon="time" selected={tab === 'recent'} onPress={() => setTab('recent')} />
        </View>
      </View>
      {!items.length ? (
        <EmptyState icon={tab === 'saved' ? 'bookmark-outline' : 'time-outline'} title={tab === 'saved' ? t('saved.empty') : t('saved.recentEmpty')} body={tab === 'saved' ? t('saved.emptyBody') : undefined} />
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
                {tab === 'saved' && <IconButton icon="trash-outline" label={t('saved.remove')} filled={false} onPress={() => remove(item.id)} color={c.danger} />}
              </View>
            </View>
          )} />
      )}
    </Screen>
  );
}
