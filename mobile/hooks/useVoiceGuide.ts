import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '@/store/settings';
import { useConversations } from '@/store/conversations';
import { placesApi } from '@/services/places';
import { ApiError } from '@/services/api';
import { ensureMicPermission, isLanguageSupported, recognitionAvailable, startRecognition } from '@/services/recognition';
import { hasVoiceFor, speak, stopSpeaking } from '@/services/speech';
import type { ChatMessage, Place, VoiceState } from '@/types';

export type Notice = 'micDenied' | 'voiceUnavailable' | 'ttsMissing' | 'sttUnsupported' | 'noSpeech' | null;
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const UNCERTAIN = /(not certain|not sure|can't verify|cannot verify|may be uncertain|according to)/i;
const EMPTY: ChatMessage[] = [];

/**
 * Voice agent: speech → text → backend (grounded Gemini) → speech.
 * Interrupt: tapping the mic while speaking stops TTS and starts listening.
 */
export function useVoiceGuide(place: Place) {
  const { t } = useTranslation();
  const { language, voiceId, speechRate } = useSettings();
  const messages = useConversations((s) => s.byPlace[place.id] ?? EMPTY);
  const append = useConversations((s) => s.append);

  const [state, setState] = useState<VoiceState>('idle');
  const [partial, setPartial] = useState('');
  const [notice, setNotice] = useState<Notice>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [muted, setMuted] = useState(false);
  const [ttsOk, setTtsOk] = useState(true);
  const cancelRec = useRef<() => void>(() => {});
  const abortAsk = useRef<AbortController | null>(null);
  const lastAnswer = useRef<string | null>(null);
  const mutedRef = useRef(muted); mutedRef.current = muted;

  // Environment checks, re-run when the language changes.
  useEffect(() => {
    let live = true;
    hasVoiceFor(language).then((ok) => { if (live) { setTtsOk(ok); setNotice((n) => (!ok ? 'ttsMissing' : n === 'ttsMissing' ? null : n)); } });
    if (!recognitionAvailable()) setNotice('voiceUnavailable');
    return () => { live = false; };
  }, [language]);

  useEffect(() => () => { cancelRec.current(); stopSpeaking(); abortAsk.current?.abort(); }, []);

  const say = useCallback((text: string) => {
    lastAnswer.current = text;
    if (mutedRef.current || !ttsOk) { setState('idle'); return; }
    setState('speaking');
    speak(text, { lang: language, voiceId, rate: speechRate, onDone: () => setState('idle'), onError: () => setState('idle') });
  }, [language, voiceId, speechRate, ttsOk]);

  const ask = useCallback(async (text: string) => {
    const q = text.trim(); if (!q) return;
    stopSpeaking(); cancelRec.current(); setError(null); setPartial('');
    append(place.id, { id: uid(), role: 'user', text: q, createdAt: Date.now() });
    setState('thinking');
    abortAsk.current?.abort(); const ctrl = (abortAsk.current = new AbortController());
    try {
      const history = [...(useConversations.getState().byPlace[place.id] ?? EMPTY)].slice(-10).map((m) => ({ role: m.role, text: m.text }));
      const r = await placesApi.guide(place, language, history, ctrl.signal);
      if (ctrl.signal.aborted) return;
      append(place.id, { id: uid(), role: 'assistant', text: r.reply, createdAt: Date.now(), uncertain: !r.grounded || UNCERTAIN.test(r.reply) });
      say(r.reply);
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setError(e instanceof ApiError ? e : new ApiError('UNKNOWN', String(e)));
      setState('idle');
    }
  }, [append, language, place, say]);

  const startListening = useCallback(async () => {
    stopSpeaking(); setNotice(null);
    if (!recognitionAvailable()) { setNotice('voiceUnavailable'); return; }
    if (!(await ensureMicPermission())) { setNotice('micDenied'); return; }
    if (!(await isLanguageSupported(language))) { setNotice('sttUnsupported'); return; }
    setState('listening'); setPartial('');
    cancelRec.current = startRecognition(language, {
      onPartial: setPartial,
      onFinal: (txt) => ask(txt),
      onError: (issue) => {
        setState('idle'); setPartial('');
        setNotice(issue === 'denied' ? 'micDenied' : issue === 'unsupported-language' ? 'sttUnsupported' : issue === 'no-speech' ? 'noSpeech' : 'voiceUnavailable');
      },
      onEnd: () => setState((s) => (s === 'listening' ? 'idle' : s)),
    });
  }, [ask, language]);

  /** Main mic button: listen / interrupt speech / stop listening. */
  const toggleMic = useCallback(() => {
    if (state === 'listening') { cancelRec.current(); setState('idle'); setPartial(''); }
    else if (state === 'thinking') { abortAsk.current?.abort(); setState('idle'); }
    else startListening(); // includes interrupting 'speaking'
  }, [startListening, state]);

  const stopAll = useCallback(() => { cancelRec.current(); stopSpeaking(); abortAsk.current?.abort(); setState('idle'); setPartial(''); }, []);
  const toggleMute = useCallback(() => { setMuted((m) => { if (!m) stopSpeaking(); return !m; }); if (state === 'speaking') setState('idle'); }, [state]);
  const repeat = useCallback(() => { const a = lastAnswer.current ?? [...messages].reverse().find((m) => m.role === 'assistant')?.text; if (a) say(a); }, [messages, say]);

  return {
    state, partial, notice, error, muted, messages, ask, toggleMic, stopAll, toggleMute, repeat,
    canListen: recognitionAvailable() && notice !== 'micDenied',
    suggestions: [1, 2, 3, 4, 5, 6].map((n) => t(`guide.q${n}`)),
  };
}
