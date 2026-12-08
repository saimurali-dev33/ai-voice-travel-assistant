import { View, type ViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { OfflineBanner } from '@/components/OfflineBanner';

export function Screen({ children, style, edges = ['top'], ...rest }: ViewProps & { edges?: ('top' | 'bottom')[]; style?: StyleProp<ViewStyle> }) {
  const c = useTheme(); const i = useSafeAreaInsets();
  return <View {...rest} style={[{ flex: 1, backgroundColor: c.background, paddingTop: edges.includes('top') ? i.top : 0, paddingBottom: edges.includes('bottom') ? i.bottom : 0 }, style]}><OfflineBanner />{children}</View>;
}
