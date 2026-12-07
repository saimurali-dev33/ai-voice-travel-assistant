import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function TabsLayout() {
  const { t } = useTranslation(); const c = useTheme();
  const icon = (a: keyof typeof Ionicons.glyphMap, b: keyof typeof Ionicons.glyphMap) =>
    ({ focused, color }: { focused: boolean; color: ColorValue }) => <Ionicons name={focused ? a : b} size={24} color={color as string} />;
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: c.primary, tabBarInactiveTintColor: c.textMuted,
      tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border, minHeight: 60 },
      tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 11 }, sceneStyle: { backgroundColor: c.background },
    }}>
      <Tabs.Screen name="index" options={{ title: t('app.name').split(' ')[0], tabBarIcon: icon('compass', 'compass-outline') }} />
      <Tabs.Screen name="search" options={{ title: t('search.title'), tabBarIcon: icon('search', 'search-outline') }} />
      <Tabs.Screen name="nearby" options={{ title: t('nearby.title'), tabBarIcon: icon('navigate', 'navigate-outline') }} />
      <Tabs.Screen name="saved" options={{ title: t('saved.title'), tabBarIcon: icon('bookmark', 'bookmark-outline') }} />
      <Tabs.Screen name="settings" options={{ title: t('settings.title'), tabBarIcon: icon('settings', 'settings-outline') }} />
    </Tabs>
  );
}
