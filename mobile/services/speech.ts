import * as Speech from 'expo-speech';
import type { LanguageCode } from '@/types';
import { getLanguage } from '@/constants/languages';

export interface VoiceOption { id: string; name: string; language: string; quality?: string }

let voicesCache: Speech.Voice[] | null = null;
async function allVoices() { return (voicesCache ??= await Speech.getAvailableVoicesAsync().catch(() => [])); }

export async function voicesFor(lang: LanguageCode): Promise<VoiceOption[]> {
  const prefix = getLanguage(lang).speechLocale.split('-')[0];
  return (await allVoices())
    .filter((v) => v.language?.toLowerCase().startsWith(prefix))
    .map((v) => ({ id: v.identifier, name: v.name, language: v.language, quality: v.quality }));
}

export async function hasVoiceFor(lang: LanguageCode): Promise<boolean> {
  const v = await allVoices();
  if (v.length === 0) return true; // can't enumerate (some Android engines): assume the engine will cope
  return (await voicesFor(lang)).length > 0;
}

export function speak(text: string, o: { lang: LanguageCode; voiceId?: string | null; rate?: number; onDone?: () => void; onError?: () => void }) {
  Speech.stop();
  Speech.speak(text, {
    language: getLanguage(o.lang).speechLocale,
    voice: o.voiceId ?? undefined,
    rate: o.rate ?? 1,
    pitch: 1.0,
    onDone: o.onDone, onStopped: o.onDone, onError: o.onError,
  });
}
export const stopSpeaking = () => Speech.stop();
