import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import en from './en.json';
import te from './te.json';
import hi from './hi.json';
import ta from './ta.json';
import kn from './kn.json';
import ml from './ml.json';
import type { LanguageCode } from '@/types';

export const SUPPORTED: LanguageCode[] = ['en', 'te', 'hi', 'ta', 'kn', 'ml'];

export function detectDeviceLanguage(): LanguageCode {
  const code = getLocales()[0]?.languageCode as LanguageCode | undefined;
  return code && SUPPORTED.includes(code) ? code : 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en }, te: { translation: te }, hi: { translation: hi },
    ta: { translation: ta }, kn: { translation: kn }, ml: { translation: ml },
  },
  lng: detectDeviceLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
