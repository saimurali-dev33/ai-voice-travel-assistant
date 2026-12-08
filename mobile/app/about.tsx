import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import * as Updates from 'expo-updates';
import Constants from 'expo-constants';
import { palette, radius, spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Logo } from '@/components/ui/Logo';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';

const FEATURES: { key: 'f1' | 'f2' | 'f3' | 'f4'; icon: IconName; color: string }[] = [
  { key: 'f1', icon: 'sparkles', color: palette.purple },
  { key: 'f2', icon: 'mic', color: palette.blue },
  { key: 'f3', icon: 'compass', color: palette.lavender },
  { key: 'f4', icon: 'map', color: palette.blue },
];

/** About TripZen: brand story, mission, highlights and vision. */
export default function About() {
  const { t } = useTranslation(); const c = useTheme();
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.xl, paddingBottom: spacing.xxxl }}>
        <LinearGradient colors={[palette.navy700, palette.navy950]} style={{ borderRadius: 32, alignItems: 'center', padding: spacing.xl, gap: spacing.md }}>
          <Logo size={170} />
          <Text variant="hero" color="#fff" accessibilityRole="header">{t('app.name')}</Text>
          <Text color={palette.lavender} style={{ textAlign: 'center' }}>{t('about.tagline')}</Text>
        </LinearGradient>

        <View style={{ gap: spacing.md }}>
          <Text variant="heading" accessibilityRole="header">{t('about.title')}</Text>
          <Text muted>{t('about.intro1')}</Text>
          <Text muted>{t('about.intro2')}</Text>
        </View>

        <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, padding: spacing.lg, gap: spacing.sm }}>
          <Text variant="label" muted accessibilityRole="header">{t('about.missionTitle').toUpperCase()}</Text>
          <Text variant="bodyStrong">{t('about.mission')}</Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <Text variant="heading" accessibilityRole="header">{t('about.specialTitle')}</Text>
          {FEATURES.map((f) => (
            <View key={f.key} style={{ flexDirection: 'row', gap: spacing.md, backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, padding: spacing.lg }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={f.icon} size={22} color={f.color} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyStrong">{t(`about.${f.key}Title`)}</Text>
                <Text muted>{t(`about.${f.key}Body`)}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="heading" accessibilityRole="header">{t('about.visionTitle')}</Text>
          <Text muted>{t('about.vision')}</Text>
        </View>

        <Text variant="bodyStrong" style={{ textAlign: 'center', color: c.primary }}>{t('about.footer')}</Text>
        <Text variant="caption" muted style={{ textAlign: 'center' }}>{t('settings.version', { v: Constants.expoConfig?.version ?? '1.0.0' })} · {Updates.updateId ? `update ${Updates.updateId.slice(0, 8)}` : 'built-in'}</Text>
        <Text variant="caption" muted style={{ textAlign: 'center' }}>Credits: place data © OpenStreetMap contributors and Wikipedia (text CC BY-SA, photos from Wikimedia Commons); map by Leaflet; weather by Open-Meteo.</Text>
        <Button label={t('common.close', { defaultValue: 'Close' })} variant="secondary" onPress={() => router.back()} />
      </ScrollView>
    </Screen>
  );
}
