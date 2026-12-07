import { GoogleGenAI } from '@google/genai';
import { AppError } from './errors';

export interface AiMessage { role: 'user' | 'assistant'; text: string }
/** Provider abstraction so Gemini can be swapped later. */
export interface AiProvider { generate(system: string, messages: AiMessage[]): Promise<string> }

export const aiConfigured = () => !!process.env.GEMINI_API_KEY;

/** Models to try in order. Primary first, then fallbacks for when one is overloaded (503) or retired (404). */
const modelChain = () => [
  process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  ...(process.env.GEMINI_FALLBACK_MODELS ?? 'gemini-flash-lite-latest,gemini-3.1-flash-lite,gemini-3.5-flash').split(','),
].map((m) => m.trim()).filter((m, i, a) => m && a.indexOf(m) === i);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isQuota = (msg: string) => /429|RESOURCE_EXHAUSTED|quota/i.test(msg);
const isFallbackable = (msg: string) => isQuota(msg) || /abort|timeout|timed out|503|UNAVAILABLE|high demand|overloaded|404|NOT_FOUND|no longer available|500|INTERNAL/i.test(msg);

export const geminiProvider: AiProvider = {
  async generate(system, messages) {
    if (!process.env.GEMINI_API_KEY) throw new AppError('NOT_CONFIGURED', 'GEMINI_API_KEY is not set on the server.');
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const request = (model: string) => ai.models.generateContent({
      model,
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })),
      config: {
        systemInstruction: system,
        maxOutputTokens: Number(process.env.GEMINI_MAX_OUTPUT_TOKENS) || 400,
        temperature: 0.6,
        abortSignal: AbortSignal.timeout(12_000), // an overloaded model must not stall the voice flow
      },
    });
    let lastMsg = '';
    for (const model of modelChain()) {
      try {
        const res = await request(model);
        const text = res.text?.trim();
        if (text) return text;
        lastMsg = 'empty answer';
      } catch (e) {
        lastMsg = e instanceof Error ? e.message : '';
        console.error('[gemini]', model, lastMsg.slice(0, 300)); // server log only; never returned to clients
        if (/API key|401|403|PERMISSION/i.test(lastMsg)) throw new AppError('NOT_CONFIGURED', 'Gemini API key was rejected.');
        if (!isFallbackable(lastMsg)) break;
        await sleep(400);
      }
    }
    if (isQuota(lastMsg)) throw new AppError('QUOTA_EXCEEDED', 'AI quota exceeded');
    throw new AppError('UPSTREAM', 'The AI service is busy right now. Please try again in a moment.');
  },
};
