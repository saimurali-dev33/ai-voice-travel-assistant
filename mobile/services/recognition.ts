import type { LanguageCode } from '@/types';
import { getLanguage } from '@/constants/languages';

/**
 * Native speech recognition (expo-speech-recognition). It is a native module that does NOT exist in Expo Go,
 * so it is required lazily; when missing, `recognition` is null and the UI falls back to text chat.
 */
type Mod = typeof import('expo-speech-recognition').ExpoSpeechRecognitionModule;
let mod: Mod | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  mod = require('expo-speech-recognition').ExpoSpeechRecognitionModule as Mod;
  if (!mod?.isRecognitionAvailable?.()) mod = null;
} catch { mod = null; }

export type RecognitionIssue = 'unavailable' | 'denied' | 'unsupported-language' | 'no-speech' | 'other';

export const recognitionAvailable = () => !!mod;

export async function ensureMicPermission(): Promise<boolean> {
  if (!mod) return false;
  const r = await mod.requestPermissionsAsync();
  return r.granted;
}

export async function isLanguageSupported(lang: LanguageCode): Promise<boolean> {
  if (!mod) return false;
  try {
    const { locales } = await mod.getSupportedLocales({});
    const prefix = getLanguage(lang).speechLocale.split('-')[0];
    return locales.some((l) => l.toLowerCase().startsWith(prefix));
  } catch { return true; } // can't tell; let start() report the error
}

export interface RecognitionHandlers {
  onPartial?: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (issue: RecognitionIssue) => void;
  onEnd?: () => void;
}

/** Starts one utterance. Returns a cancel function. */
export function startRecognition(lang: LanguageCode, h: RecognitionHandlers): () => void {
  if (!mod) { h.onError('unavailable'); return () => {}; }
  let delivered = false;
  const subs = [
    mod.addListener('result', (e) => {
      const text = e.results?.[0]?.transcript?.trim() ?? '';
      if (e.isFinal) { if (text && !delivered) { delivered = true; h.onFinal(text); } }
      else if (text) h.onPartial?.(text);
    }),
    mod.addListener('error', (e) => {
      if (e.error === 'aborted') return;
      h.onError(e.error === 'not-allowed' ? 'denied' : e.error === 'language-not-supported' ? 'unsupported-language' : e.error === 'no-speech' ? 'no-speech' : 'other');
    }),
    mod.addListener('end', () => { subs.forEach((s) => s.remove()); h.onEnd?.(); }),
  ];
  mod.start({ lang: getLanguage(lang).speechLocale, interimResults: true, continuous: false, addsPunctuation: true });
  return () => { try { mod?.abort(); } catch { /* ignore */ } };
}
