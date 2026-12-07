import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type Colors } from '@/constants/theme';
import { useSettings } from '@/store/settings';

export function useTheme(): Colors {
  const system = useColorScheme();
  const pref = useSettings((s) => s.theme);
  const scheme = pref === 'system' ? (system ?? 'dark') : pref;
  return scheme === 'light' ? lightColors : darkColors;
}
