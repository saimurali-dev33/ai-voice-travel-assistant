import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '@/constants/theme';
import { Text } from '@/components/ui/Text';
import { useAsync } from '@/hooks/useAsync';
import { useTheme } from '@/hooks/useTheme';
import { fetchWeather } from '@/services/weather';
import type { Coords } from '@/types';

/** Compact "weather right now" card for a place (Open-Meteo, free). Hidden if unavailable. */
export function WeatherCard({ at }: { at: Coords }) {
  const { t } = useTranslation(); const c = useTheme();
  const w = useAsync((sig) => fetchWeather(at, sig), [at.lat.toFixed(2), at.lon.toFixed(2)], `weather:${at.lat.toFixed(2)},${at.lon.toFixed(2)}`);
  if (!w.data) return null;
  const d = w.data;
  return (
    <View accessible accessibilityLabel={`${t('place.weather')}: ${d.temp}°, ${d.label}`} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}>
      <Text style={{ fontSize: 34 }}>{d.icon}</Text>
      <View style={{ flex: 1 }}>
        <Text variant="heading">{d.temp}°C  <Text muted>{d.label}</Text></Text>
        <Text variant="caption" muted>{t('place.weather')} · ↓{d.min}° ↑{d.max}° · 💨 {d.wind} km/h · 💧 {d.humidity}%</Text>
      </View>
    </View>
  );
}
