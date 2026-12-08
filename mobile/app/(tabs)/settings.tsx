import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '@/constants/theme';
import { UpdateGroup } from '@/features/settings/UpdateGroup';
import { LanguageSelector } from '@/components/LanguageSheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import { getPermission, type LocationPermission } from '@/services/location';
import { voicesFor, type VoiceOption } from '@/services/speech';
import { useSettings } from '@/store/settings';
import { usePlaces } from '@/store/places';
import { useConversations } from '@/store/conversations';
import { useAuth } from '@/store/auth';

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const c = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="label" muted accessibilityRole="header">{title.toUpperCase()}</Text>
      <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, padding: spacing.lg, gap: spacing.md }}>{children}</View>
    </View>
  );
}

export default function Settings() {
  const { t } = useTranslation(); const c = useTheme();
  const { language, theme, setTheme, voiceId, setVoiceId, speechRate, setSpeechRate } = useSettings();
  const [perm, setPerm] = useState<LocationPermission>('undetermined'); const [voices, setVoices] = useState<VoiceOption[]>([]);
  const { user, signOut, deleteAccount } = useAuth();
  useEffect(() => { getPermission().then(setPerm); }, []);
  useEffect(() => { voicesFor(language).then(setVoices); }, [language]);

  const clear = () => Alert.alert(t('settings.clearData'), t('settings.clearConfirm'), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('saved.remove'), style: 'destructive', onPress: () => { usePlaces.getState().clearAll(); useConversations.getState().clearAll(); } },
  ]);

  const removeAccount = () => Alert.alert(t('settings.deleteAccount'), t('settings.deleteConfirm'), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('settings.deleteAccount'), style: 'destructive', onPress: () => deleteAccount().catch((e) => Alert.alert(t('settings.deleteAccount'), String(e?.message ?? e))) },
  ]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.xl, paddingBottom: spacing.xxxl }}>
        <Text variant="hero" accessibilityRole="header">{t('settings.title')}</Text>

        <Group title={t('settings.account')}>
          {user ? (<>
            <Text>{t('settings.signedInAs', { email: user.email ?? '' })}</Text>
            <Button label={t('settings.signOut')} variant="secondary" onPress={() => { signOut(); }} />
            <Button label={t('settings.deleteAccount')} variant="ghost" onPress={removeAccount} />
          </>) : (<>
            <Text muted>{t('settings.guest')}</Text>
            <Button label={`${t('auth.signIn')} / ${t('auth.signUp')}`} onPress={() => router.push('/auth')} />
          </>)}
        </Group>

        <Group title={t('settings.language')}><View style={{ alignItems: 'flex-start' }}><LanguageSelector /></View></Group>

        <Group title={t('settings.voice')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Chip label={t('settings.voiceDefault')} selected={voiceId === null} onPress={() => setVoiceId(null)} />
            {voices.slice(0, 8).map((v) => <Chip key={v.id} label={v.name} selected={voiceId === v.id} onPress={() => setVoiceId(v.id)} />)}
          </View>
          <Text variant="label" muted>{t('settings.speed').toUpperCase()}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {[{ k: 'slow', v: 0.8 }, { k: 'normal', v: 1 }, { k: 'fast', v: 1.2 }].map((o) => <Chip key={o.k} label={t(`settings.${o.k}`)} selected={speechRate === o.v} onPress={() => setSpeechRate(o.v)} />)}
          </View>
        </Group>

        <Group title={t('settings.theme')}>
          <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
            {(['system', 'dark', 'light'] as const).map((o) => <Chip key={o} label={t(`settings.theme${o[0].toUpperCase()}${o.slice(1)}`)} selected={theme === o} onPress={() => setTheme(o)} />)}
          </View>
        </Group>

        <Group title={t('settings.location')}>
          <Text>{perm === 'granted' ? t('settings.granted') : t('settings.denied')}</Text>
          <Button label={t('common.openSettings')} variant="secondary" onPress={() => Linking.openSettings()} />
        </Group>

        <Group title={t('app.name')}><Button label={t('settings.about')} variant="secondary" icon="information-circle-outline" onPress={() => router.push('/about')} /></Group>

        <Group title={t('settings.update')}><UpdateGroup /></Group>

        <Group title={t('settings.privacy')}><Text muted>{t('settings.privacyBody')}</Text><Button label={t('settings.clearData')} variant="ghost" onPress={clear} /></Group>
        <Group title={t('settings.aiUsage')}><Text muted>{t('settings.aiUsageBody')}</Text></Group>
        <Text variant="caption" muted style={{ textAlign: 'center' }}>{t('settings.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
      </ScrollView>
    </Screen>
  );
}
