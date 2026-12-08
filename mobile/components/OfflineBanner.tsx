import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { spacing } from '@/constants/theme';
import { useOnline } from '@/hooks/useOnline';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

/** Slim notice shown on every screen while the phone has no connection. */
export function OfflineBanner() {
  const { t } = useTranslation(); const c = useTheme(); const online = useOnline();
  if (online) return null;
  return (
    <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, backgroundColor: c.surfaceAlt }}>
      <Icon name="cloud-offline-outline" size={18} color={c.danger} />
      <Text variant="caption" style={{ flex: 1 }}>{t('common.offlineBanner')}</Text>
    </View>
  );
}
