import { useState } from 'react';
import { View } from 'react-native';
import * as Updates from 'expo-updates';
import { useTranslation } from 'react-i18next';
import { spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';

type Phase = 'idle' | 'checking' | 'downloading' | 'uptodate' | 'error' | 'unsupported';

/** "Check for updates": downloads the latest over-the-air update for this build and restarts into it. */
export function UpdateGroup() {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<Phase>('idle');
  const id = Updates.updateId ? Updates.updateId.slice(0, 8) : null;

  const run = async () => {
    if (!Updates.isEnabled) { setPhase('unsupported'); return; }
    try {
      setPhase('checking');
      const check = await Updates.checkForUpdateAsync();
      if (!check.isAvailable) { setPhase('uptodate'); return; }
      setPhase('downloading');
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync(); // restarts the app on the new version
    } catch { setPhase('error'); }
  };

  const busy = phase === 'checking' || phase === 'downloading';
  const msg: Record<Phase, string | null> = {
    idle: null, checking: t('settings.updateChecking'), downloading: t('settings.updateDownloading'),
    uptodate: t('settings.updateLatest'), error: t('settings.updateError'), unsupported: t('settings.updateUnsupported'),
  };
  return (
    <View style={{ gap: spacing.md }}>
      <Text muted>{t('settings.updateBody')}</Text>
      <Button label={t('settings.updateCheck')} icon="cloud-download-outline" variant="secondary" loading={busy} onPress={run} />
      {msg[phase] ? <Text variant="caption" muted accessibilityLiveRegion="polite">{msg[phase]}</Text> : null}
      <Text variant="caption" muted>{id ? `Update ${id}` : 'Built-in version'}</Text>
    </View>
  );
}
