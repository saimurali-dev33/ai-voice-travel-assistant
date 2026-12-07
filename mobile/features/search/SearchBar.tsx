import { Pressable, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { fonts, minTouch, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/components/ui/Icon';

interface Props { value?: string; onChangeText?: (s: string) => void; placeholder?: string; onPress?: () => void; autoFocus?: boolean; onSubmit?: () => void }

/** With `onPress` it renders as a tappable fake input (home); otherwise a real text field. */
export function SearchBar({ value, onChangeText, placeholder, onPress, autoFocus, onSubmit }: Props) {
  const { t } = useTranslation(); const c = useTheme();
  const box = { minHeight: minTouch + 8, borderRadius: radius.pill, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, paddingHorizontal: spacing.lg, flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md };
  const ph = placeholder ?? t('home.searchPlaceholder');
  if (onPress) {
    return (
      <Pressable accessibilityRole="search" accessibilityLabel={ph} onPress={onPress} style={box}>
        <Icon name="search" color={c.secondary} /><TextLike text={ph} />
      </Pressable>
    );
  }
  return (
    <View style={box}>
      <Icon name="search" color={c.secondary} />
      <TextInput
        accessibilityLabel={ph} value={value} onChangeText={onChangeText} placeholder={ph} placeholderTextColor={c.textMuted} autoFocus={autoFocus}
        returnKeyType="search" onSubmitEditing={onSubmit} autoCorrect={false} autoCapitalize="none"
        style={{ flex: 1, color: c.text, fontFamily: fonts.body, fontSize: 16, paddingVertical: spacing.md }}
      />
      {!!value && (
        <Pressable accessibilityRole="button" accessibilityLabel={t('search.clear')} hitSlop={12} onPress={() => onChangeText?.('')}><Icon name="close-circle" color={c.textMuted} /></Pressable>
      )}
    </View>
  );
}

import { Text } from '@/components/ui/Text';
const TextLike = ({ text }: { text: string }) => <Text muted style={{ flex: 1 }} numberOfLines={1}>{text}</Text>;
