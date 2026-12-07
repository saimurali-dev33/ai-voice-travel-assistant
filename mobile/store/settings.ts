import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n, { detectDeviceLanguage } from '@/localization';
import type { LanguageCode, ThemePreference } from '@/types';

interface SettingsState {
  language: LanguageCode;
  theme: ThemePreference;
  voiceId: string | null; // null = device default for the language
  speechRate: number; // 0.5 .. 1.5
  onboarded: boolean;
  hydrated: boolean;
  setLanguage: (l: LanguageCode) => void;
  setTheme: (t: ThemePreference) => void;
  setVoiceId: (id: string | null) => void;
  setSpeechRate: (r: number) => void;
  completeOnboarding: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      language: detectDeviceLanguage(),
      theme: 'system',
      voiceId: null,
      speechRate: 1,
      onboarded: false,
      hydrated: false,
      setLanguage: (language) => {
        i18n.changeLanguage(language);
        set({ language, voiceId: null }); // voices are language specific
      },
      setTheme: (theme) => set({ theme }),
      setVoiceId: (voiceId) => set({ voiceId }),
      setSpeechRate: (speechRate) => set({ speechRate }),
      completeOnboarding: () => set({ onboarded: true }),
    }),
    {
      name: 'exploremate.settings.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        language: s.language, theme: s.theme, voiceId: s.voiceId, speechRate: s.speechRate, onboarded: s.onboarded,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) i18n.changeLanguage(state.language);
        useSettings.setState({ hydrated: true });
      },
    },
  ),
);
