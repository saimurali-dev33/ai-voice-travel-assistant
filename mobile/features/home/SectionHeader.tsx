import { View } from 'react-native';
import { spacing } from '@/constants/theme';
import { Text } from '@/components/ui/Text';
export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
      <Text variant="title" accessibilityRole="header">{title}</Text>{action}
    </View>
  );
}
