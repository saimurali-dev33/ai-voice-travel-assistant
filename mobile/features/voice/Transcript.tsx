import { useEffect, useRef } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Text } from '@/components/ui/Text';
import type { ChatMessage } from '@/types';

export function Transcript({ messages, partial, thinking }: { messages: ChatMessage[]; partial?: string; thinking?: boolean }) {
  const { t } = useTranslation(); const c = useTheme(); const ref = useRef<ScrollViewInstance>(null);
  useEffect(() => { ref.current?.scrollToEnd({ animated: true }); }, [messages.length, partial, thinking]);
  if (!messages.length && !partial) return <Text muted style={{ textAlign: 'center', padding: spacing.xl }}>{t('guide.transcriptEmpty')}</Text>;
  return (
    <ScrollView ref={ref} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }} keyboardShouldPersistTaps="handled" accessibilityLabel="Conversation">
      {messages.map((m) => {
        const mine = m.role === 'user';
        return (
          <View key={m.id} accessible accessibilityLabel={`${mine ? t('guide.you') : t('guide.guideName')}: ${m.text}`}
            style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '86%', backgroundColor: mine ? c.primary : c.surface, borderRadius: radius.lg,
              borderBottomRightRadius: mine ? 4 : radius.lg, borderBottomLeftRadius: mine ? radius.lg : 4, padding: spacing.md, borderWidth: mine ? 0 : 1, borderColor: c.border, gap: 4 }}>
            <Text color={mine ? c.textOnAccent : c.text}>{m.text}</Text>
            {m.uncertain && !mine ? <Text variant="caption" color={c.secondary}>{t('guide.uncertainNote')}</Text> : null}
          </View>
        );
      })}
      {partial ? <View style={{ alignSelf: 'flex-end', maxWidth: '86%', opacity: 0.6, padding: spacing.md }}><Text muted>{partial}</Text></View> : null}
    </ScrollView>
  );
}
