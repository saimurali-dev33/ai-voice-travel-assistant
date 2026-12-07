import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { spacing } from '@/constants/theme';
import { ApiError } from '@/services/api';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export function EmptyState({ icon = 'compass-outline', title, body, action }: { icon?: IconName; title: string; body?: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={{ alignItems: 'center', padding: spacing.xxl, gap: spacing.md }} accessible accessibilityLabel={`${title}. ${body ?? ''}`}>
      <Icon name={icon} size={40} />
      <Text variant="heading" style={{ textAlign: 'center' }}>{title}</Text>
      {body ? <Text muted style={{ textAlign: 'center' }}>{body}</Text> : null}
      {action ? <Button label={action.label} onPress={action.onPress} variant="secondary" /> : null}
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: ApiError | Error | null; onRetry?: () => void }) {
  const { t } = useTranslation();
  const key = error instanceof ApiError ? error.i18nKey : 'errors.unknown';
  return <EmptyState icon="cloud-offline-outline" title={t(key)} action={onRetry ? { label: t('common.retry'), onPress: onRetry } : undefined} />;
}
