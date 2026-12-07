import { GoogleGenAI } from '@google/genai';
import { AppError } from './errors';

export interface AiMessage { role: 'user' | 'assistant'; text: string }
/** Provider abstraction so Gemini can be swapped later. */
export interface AiProvider { generate(system: string, messages: AiMessage[]): Promise<string> }

export const aiConfigured = () => !!process.env.GEMINI_API_KEY;

export const geminiProvider: AiProvider = {
  async generate(system, messages) {
    if (!process.env.GEMINI_API_KEY) throw new AppError('NOT_CONFIGURED', 'GEMINI_API_KEY is not set on the server.');
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    try {
      const res = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-flash-latest',
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })),
        config: {
          systemInstruction: system,
          maxOutputTokens: Number(process.env.GEMINI_MAX_OUTPUT_TOKENS) || 400,
          temperature: 0.6,
        },
      });
      const text = res.text?.trim();
      if (!text) throw new AppError('UPSTREAM', 'The AI returned an empty answer.');
      return text;
    } catch (e) {
      if (e instanceof AppError) throw e;
      const msg = e instanceof Error ? e.message : '';
      if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) throw new AppError('QUOTA_EXCEEDED', 'AI quota exceeded');
      if (/API key|401|403|PERMISSION/i.test(msg)) throw new AppError('NOT_CONFIGURED', 'Gemini API key was rejected.');
      throw new AppError('UPSTREAM', 'The AI service failed.');
    }
  },
};
