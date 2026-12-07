import { Pressable } from 'react-native';
import { minTouch, radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Icon, type IconName } from './Icon';

export function IconButton({ icon, label, onPress, active, size = minTouch, filled = true, color }: {
  icon: IconName; label: string; onPress: () => void; active?: boolean; size?: number; filled?: boolean; color?: string;
}) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active }} onPress={onPress} hitSlop={6}
      style={({ pressed }) => ({ width: size, height: size, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
        backgroundColor: active ? c.primary : filled ? c.surfaceAlt : 'transparent', opacity: pressed ? 0.8 : 1 })}>
      <Icon name={icon} color={color ?? (active ? c.textOnAccent : c.text)} />
    </Pressable>
  );
}
