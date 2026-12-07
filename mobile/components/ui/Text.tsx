import { Text as RNText, type TextProps } from 'react-native';
import { type } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Variant = keyof typeof type;
interface Props extends TextProps { variant?: Variant; muted?: boolean; color?: string }

export function Text({ variant = 'body', muted, color, style, ...rest }: Props) {
  const c = useTheme();
  return <RNText {...rest} style={[type[variant], { color: color ?? (muted ? c.textMuted : c.text) }, style]} />;
}
