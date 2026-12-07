import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, minTouch, palette, radius, spacing } from '@/constants/theme';
import { LanguageSelector } from '@/components/LanguageSheet';
import { PlaceImage } from '@/components/PlaceImage';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { Logo } from '@/components/ui/Logo';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { EmptyState } from '@/components/ui/StateViews';
import { MicButton } from '@/features/voice/MicButton';
import { Transcript } from '@/features/voice/Transcript';
import { Waveform } from '@/features/voice/Waveform';
import { useResolvedPlace } from '@/hooks/useResolvedPlace';
import { usePlaceImage } from '@/hooks/usePlaceImage';
import { useTheme } from '@/hooks/useTheme';
import { useVoiceGuide } from '@/hooks/useVoiceGuide';
import { getLanguage } from '@/constants/languages';
import { useSettings } from '@/store/settings';
import type { Place } from '@/types';

function Guide({ place }: { place: Place }) {
  const { t } = useTranslation(); const c = useTheme(); const insets = useSafeAreaInsets();
  const lang = useSettings((s) => s.language);
  const g = useVoiceGuide(place); const img = usePlaceImage(place, true);
  const [text, setText] = useState('');
  const photo = place.imageUrl ?? img.imageUrl;
  const submit = () => { if (text.trim()) { g.ask(text); setText(''); } };
  const status = g.state === 'idle' ? t('guide.idle') : t(`guide.${g.state}`);
  const micLabel = g.state === 'listening' ? t('guide.stop') : g.state === 'speaking' ? t('guide.tapToInterrupt') : g.state === 'thinking' ? t('common.cancel') : t('guide.tapToTalk');
  const noticeText = g.notice && (g.notice === 'ttsMissing' || g.notice === 'sttUnsupported' ? t(`guide.${g.notice}`, { language: getLanguage(lang).english }) : t(`guide.${g.notice}`));

  return (
    <View style={{ flex: 1, backgroundColor: palette.navy900 }}>
      {photo && <Image source={{ uri: photo }} style={{ position: 'absolute', inset: 0, opacity: 0.18 }} blurRadius={30} contentFit="cover" />}
      <KeyboardAvoidingView style={{ flex: 1, paddingTop: insets.top }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
          <IconButton icon="chevron-down" label={t('guide.minimize')} onPress={() => { g.stopAll(); router.back(); }} />
          <PlaceImage uri={photo} style={{ width: 44, height: 44, borderRadius: 12 }} label={place.name} />
          <View style={{ flex: 1 }}><Text variant="heading" color="#fff" numberOfLines={1}>{place.name}</Text><Text variant="caption" color="rgba(255,255,255,0.7)" numberOfLines={1}>{place.address || place.category}</Text></View>
          <LanguageSelector compact />
        </View>

        <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: palette.navy700, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: g.state === 'speaking' ? palette.purple : palette.blue }}><Logo size={40} /></View>
          <Waveform state={g.state} />
          <Text color="#fff" accessibilityLiveRegion="polite" style={{ fontFamily: fonts.bodyMedium }}>{status}</Text>
        </View>

        {(noticeText || g.error) && (
          <View style={{ marginHorizontal: spacing.lg, padding: spacing.md, borderRadius: radius.md, backgroundColor: palette.navy700, flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }} accessibilityLiveRegion="polite">
            <Icon name="information-circle" color={palette.lavender} size={20} />
            <View style={{ flex: 1 }}>
              <Text variant="caption" color="#fff">{g.error ? t(g.error.i18nKey) : noticeText}</Text>
            </View>
            {g.notice === 'micDenied' && <Pressable accessibilityRole="button" onPress={() => Linking.openSettings()} style={{ minHeight: 44, justifyContent: 'center' }}><Text variant="caption" color={palette.purple}>{t('common.openSettings')}</Text></Pressable>}
          </View>
        )}

        <View style={{ flex: 1 }}><Transcript messages={g.messages} partial={g.partial} thinking={g.state === 'thinking'} /></View>

        <View>
          <Text variant="label" color="rgba(255,255,255,0.6)" style={{ paddingHorizontal: spacing.lg, marginBottom: 6 }}>{t('guide.suggested').toUpperCase()}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
            {g.suggestions.map((q) => (
              <Pressable key={q} accessibilityRole="button" accessibilityLabel={q} onPress={() => g.ask(q)}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.pill, backgroundColor: palette.navy700, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
                <Text variant="caption" color="#fff">{q}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, margin: spacing.lg, marginBottom: spacing.sm, paddingLeft: spacing.lg, borderRadius: radius.pill, backgroundColor: palette.navy800, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
          <TextInput accessibilityLabel={t('guide.typeMessage')} placeholder={t('guide.typeMessage')} placeholderTextColor="rgba(255,255,255,0.5)" value={text} onChangeText={setText} onSubmitEditing={submit} returnKeyType="send"
            style={{ flex: 1, color: '#fff', fontFamily: fonts.body, fontSize: 16, minHeight: minTouch }} />
          <IconButton icon="send" label={t('guide.send')} onPress={submit} active={!!text.trim()} />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', paddingBottom: insets.bottom + spacing.md }}>
          <IconButton icon={g.muted ? 'volume-mute' : 'volume-high'} label={g.muted ? t('guide.unmute') : t('guide.mute')} onPress={g.toggleMute} active={g.muted} />
          <IconButton icon="stop-circle" label={t('guide.stop')} onPress={g.stopAll} />
          <MicButton state={g.state} onPress={g.toggleMic} label={micLabel} />
          <IconButton icon="refresh" label={t('guide.repeat')} onPress={g.repeat} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

export default function GuideScreen() {
  const { t } = useTranslation(); const { id } = useLocalSearchParams<{ id: string }>(); const place = useResolvedPlace(id);
  if (!place) return <Screen><EmptyState title={t('errors.notFound')} action={{ label: t('common.back'), onPress: () => router.back() }} /></Screen>;
  return <Guide place={place} />;
}
