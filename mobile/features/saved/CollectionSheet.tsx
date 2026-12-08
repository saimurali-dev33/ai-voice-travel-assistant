import { useState } from 'react';
import { Modal, Pressable, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, radius, spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import { usePlaces } from '@/store/places';

/** Bottom sheet: tick the collections a saved place belongs to, or create a new one. */
export function CollectionSheet({ open, placeId, onClose }: { open: boolean; placeId: string | null; onClose: () => void }) {
  const { t } = useTranslation(); const c = useTheme(); const insets = useSafeAreaInsets();
  const collections = usePlaces((s) => s.collections); const toggle = usePlaces((s) => s.toggleInCollection); const create = usePlaces((s) => s.createCollection);
  const [name, setName] = useState('');
  const add = () => { const n = name.trim(); if (!n) return; const id = create(n); if (placeId) toggle(id, placeId); setName(''); };

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel={t('saved.done')} onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} />
      <View style={{ backgroundColor: c.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, paddingBottom: insets.bottom + spacing.lg, gap: spacing.md }}>
        <Text variant="title" accessibilityRole="header">{placeId ? t('saved.addTo') : t('saved.newCollection')}</Text>
        {collections.length === 0 ? <Text muted>{t('saved.noCollections')}</Text> : collections.map((col) => {
          const on = !!placeId && col.placeIds.includes(placeId);
          if (!placeId) return <View key={col.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 40 }}><Icon name="folder" color={c.secondary} /><Text style={{ flex: 1 }}>{col.name}</Text><Text variant="caption" muted>{col.placeIds.length}</Text></View>;
          return (
            <Pressable key={col.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={col.name} onPress={() => placeId && toggle(col.id, placeId)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}>
              <Icon name={on ? 'checkbox' : 'square-outline'} color={on ? c.primary : c.textMuted} />
              <Text style={{ flex: 1 }}>{col.name}</Text>
              <Text variant="caption" muted>{col.placeIds.length}</Text>
            </Pressable>
          );
        })}
        <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
          <TextInput accessibilityLabel={t('saved.nameCollection')} value={name} onChangeText={setName} onSubmitEditing={add} placeholder={t('saved.nameCollection')} placeholderTextColor={c.textMuted} maxLength={40}
            style={{ flex: 1, color: c.text, fontFamily: fonts.body, fontSize: 16, backgroundColor: c.surfaceAlt, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md }} />
          <Button label={t('saved.create')} onPress={add} disabled={!name.trim()} />
        </View>
        <Button label={t('saved.done')} variant="secondary" onPress={onClose} />
      </View>
    </Modal>
  );
}
