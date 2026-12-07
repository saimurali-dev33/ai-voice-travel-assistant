import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, getLanguage } from '@/constants/languages';
import { minTouch, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useSettings } from '@/store/settings';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

/** Compact pill that opens a language picker. Changing it updates UI, AI replies and voice (store.setLanguage). */
export function LanguageSelector({ compact }: { compact?: boolean }) {
  const { t } = useTranslation(); const c = useTheme();
  const { language, setLanguage } = useSettings(); const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`${t('settings.language')}: ${getLanguage(language).native}`} onPress={() => setOpen(true)}
        style={{ minHeight: minTouch - 4, paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="language" size={18} color={c.secondary} />
        {!compact && <Text variant="bodyStrong" style={{ fontSize: 14 }}>{getLanguage(language).native}</Text>}
      </Pressable>
      <Modal transparent animationType="fade" visible={open} onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel={t('common.close')} style={{ flex: 1, backgroundColor: c.overlay, justifyContent: 'flex-end' }} onPress={() => setOpen(false)}>
          <View style={{ backgroundColor: c.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.xs }}>
            <Text variant="heading" style={{ marginBottom: spacing.sm }}>{t('settings.language')}</Text>
            {LANGUAGES.map((l) => (
              <Pressable key={l.code} accessibilityRole="radio" accessibilityState={{ selected: l.code === language }} onPress={() => { setLanguage(l.code); setOpen(false); }}
                style={{ minHeight: minTouch + 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: l.code === language ? c.surfaceAlt : 'transparent' }}>
                <View><Text variant="bodyStrong">{l.native}</Text><Text variant="caption" muted>{l.english}</Text></View>
                {l.code === language && <Icon name="checkmark-circle" color={c.primary} />}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
