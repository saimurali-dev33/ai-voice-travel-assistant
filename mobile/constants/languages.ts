import type { LanguageCode } from '@/types';

export interface LanguageInfo {
  code: LanguageCode;
  native: string;
  english: string;
  /** BCP-47 locale for speech recognition & TTS */
  speechLocale: string;
}

export const LANGUAGES: LanguageInfo[] = [
  { code: 'en', native: 'English', english: 'English', speechLocale: 'en-IN' },
  { code: 'te', native: 'తెలుగు', english: 'Telugu', speechLocale: 'te-IN' },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi', speechLocale: 'hi-IN' },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil', speechLocale: 'ta-IN' },
  { code: 'kn', native: 'ಕನ್ನಡ', english: 'Kannada', speechLocale: 'kn-IN' },
  { code: 'ml', native: 'മലയാളം', english: 'Malayalam', speechLocale: 'ml-IN' },
];

export const getLanguage = (code: LanguageCode) =>
  LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
