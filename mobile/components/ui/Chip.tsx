import { Pressable } from 'react-native';
import { minTouch, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Text } from './Text';
import { Icon, type IconName } from './Icon';

export function Chip({ label, icon, selected, onPress }: { label: string; icon?: IconName; selected?: boolean; onPress?: () => void }) {
  const c = useTheme();
  const fg = selected ? c.textOnAccent : c.text;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!selected }} onPress={onPress}
      style={({ pressed }) => ({ minHeight: minTouch - 4, paddingHorizontal: spacing.lg, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
        backgroundColor: selected ? c.primary : c.surface, borderWidth: 1, borderColor: selected ? c.primary : c.border, opacity: pressed ? 0.85 : 1 })}>
      {icon && <Icon name={icon} size={18} color={selected ? c.textOnAccent : c.secondary} />}
      <Text variant="bodyStrong" color={fg} style={{ fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}
