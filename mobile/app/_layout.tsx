import '@/localization';
import { useEffect } from 'react';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { ScrollView, Text as RNText, Pressable } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useTheme } from '@/hooks/useTheme';
import { useSettings } from '@/store/settings';
import { sync } from '@/services/sync';
import { useAuth } from '@/store/auth';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Shown instead of a silent crash if a screen throws. Plain RN components only, so it can't fail itself. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  SplashScreen.hideAsync().catch(() => {});
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0B1020' }} contentContainerStyle={{ padding: 24, paddingTop: 80, gap: 12 }}>
      <RNText style={{ color: '#F8FAFC', fontSize: 22, fontWeight: '700' }}>Something went wrong</RNText>
      <RNText selectable style={{ color: '#C4B5FD', fontSize: 14 }}>{String(error?.message ?? error)}</RNText>
      <RNText selectable style={{ color: '#94A3B8', fontSize: 11 }}>{String(error?.stack ?? '').slice(0, 1500)}</RNText>
      <Pressable onPress={retry} style={{ backgroundColor: '#8B5CF6', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 }}>
        <RNText style={{ color: '#fff', fontWeight: '600' }}>Try again</RNText>
      </Pressable>
    </ScrollView>
  );
}

export default function RootLayout() {
  const c = useTheme();
  const [fontsLoaded] = useFonts({ Fraunces_600SemiBold, Fraunces_700Bold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  const { language, theme, voiceId, speechRate, hydrated } = useSettings();

  useEffect(() => { useAuth.getState().init(); }, []);
  useEffect(() => { if (fontsLoaded) SplashScreen.hideAsync().catch(() => {}); }, [fontsLoaded]);
  // Preferences live in Supabase; push (debounced) whenever they change. Best-effort.
  useEffect(() => {
    if (!hydrated) return;
    const id = setTimeout(() => sync.prefs({ language, theme, voiceId, speechRate }), 1500);
    return () => clearTimeout(id);
  }, [hydrated, language, theme, voiceId, speechRate]);

  if (!fontsLoaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.background }}>
      <SafeAreaProvider>
        <StatusBar style={c.scheme === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background }, animation: 'fade_from_bottom' }}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="place/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="about" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="trip" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="toolkit" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="journey" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="auth" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="guide/[id]" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
