import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { fonts, minTouch, radius, spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/store/auth';
import { useSettings } from '@/store/settings';

/** Email + password sign in / sign up. Guests can dismiss this and keep using the app. */
export default function AuthScreen() {
  const { t } = useTranslation(); const c = useTheme();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<string | null>(null);

  // Signing in from the welcome flow should land in the app, not back on the slides.
  const done = () => {
    const st = useSettings.getState();
    if (!st.onboarded) { st.completeOnboarding(); router.replace('/(tabs)'); } else router.back();
  };

  const submit = async () => {
    if (!email.trim() || !password) { setMsg(t('auth.fillAll')); return; }
    setBusy(true); setMsg(null);
    try {
      if (mode === 'in') { await signIn(email, password); done(); }
      else if (await signUp(email, password)) done();
      else { setMsg(t('auth.checkEmail')); setMode('in'); }
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };

  const input = { minHeight: minTouch + 8, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, paddingHorizontal: spacing.lg, color: c.text, fontFamily: fonts.body, fontSize: 16 };
  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
          <Text variant="hero" accessibilityRole="header">{mode === 'in' ? t('auth.signIn') : t('auth.signUp')}</Text>
          <Text muted>{t('auth.why')}</Text>
          <View style={{ gap: spacing.md }}>
            <TextInput accessibilityLabel={t('auth.email')} placeholder={t('auth.email')} placeholderTextColor={c.textMuted} value={email} onChangeText={setEmail}
              autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" autoComplete="email" style={input} />
            <TextInput accessibilityLabel={t('auth.password')} placeholder={mode === 'up' ? `${t('auth.password')} (${t('auth.passwordHint')})` : t('auth.password')} placeholderTextColor={c.textMuted}
              value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" textContentType={mode === 'up' ? 'newPassword' : 'password'}
              autoComplete={mode === 'up' ? 'new-password' : 'current-password'} onSubmitEditing={submit} style={input} />
          </View>
          {!!msg && <Text color="#c0392b" accessibilityLiveRegion="polite">{msg}</Text>}
          <Button label={mode === 'in' ? t('auth.signIn') : t('auth.signUp')} onPress={submit} loading={busy} />
          <Button label={mode === 'in' ? t('auth.noAccount') : t('auth.haveAccount')} variant="ghost" onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null); }} />
          <Button label={t('common.cancel')} variant="ghost" onPress={() => router.back()} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
