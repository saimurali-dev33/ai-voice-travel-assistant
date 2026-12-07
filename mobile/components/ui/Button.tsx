import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { minTouch, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Text } from './Text';
import { Icon, type IconName } from './Icon';

interface Props {
  label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'ghost'; icon?: IconName; loading?: boolean;
  disabled?: boolean; style?: StyleProp<ViewStyle>; accessibilityHint?: string;
}

export function Button({ label, onPress, variant = 'primary', icon, loading, disabled, style, accessibilityHint }: Props) {
  const c = useTheme();
  const bg = variant === 'primary' ? c.primary : variant === 'secondary' ? c.surfaceAlt : 'transparent';
  const fg = variant === 'primary' ? c.textOnAccent : c.text;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onPress(); }}
      style={({ pressed }) => [s.base, { backgroundColor: bg, borderColor: variant === 'ghost' ? c.border : 'transparent', opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (<>
        {icon && <Icon name={icon} color={fg} size={20} />}
        <Text variant="bodyStrong" color={fg}>{label}</Text>
      </>)}
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: { minHeight: minTouch + 4, borderRadius: radius.pill, paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderWidth: 1 },
});
