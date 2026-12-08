import { z } from 'zod';
import { fail, ok, AppError } from '@/lib/errors';
import { aiConfigured, geminiProvider } from '@/lib/ai';
import { getWikiInfo } from '@/lib/wiki';
import { cached } from '@/lib/cache';
import { burstLimit } from '@/lib/ratelimit';
import { identity } from '@/lib/auth';
import { db, supabaseConfigured } from '@/lib/supabase';

export const maxDuration = 60; // a multi-day itinerary is a long generation

const LANG_NAME = { en: 'English', te: 'Telugu', hi: 'Hindi', ta: 'Tamil', kn: 'Kannada', ml: 'Malayalam' } as const;

const Body = z.object({
  language: z.enum(['en', 'te', 'hi', 'ta', 'kn', 'ml']),
  destination: z.string().trim().min(2).max(120),
  lat: z.number().min(-90).max(90).optional(), lon: z.number().min(-180).max(180).optional(),
  days: z.number().int().min(1).max(7),
  pace: z.enum(['relaxed', 'balanced', 'packed']).default('balanced'),
  interests: z.array(z.enum(['history', 'nature', 'food', 'shopping', 'hidden'])).max(5).default([]),
});

const Item = z.object({ time: z.string().max(40), title: z.string().max(140), description: z.string().max(500), area: z.string().max(100).optional().nullable() });
const Plan = z.object({
  title: z.string().max(160), summary: z.string().max(600), bestTime: z.string().max(200).optional().nullable(),
  days: z.array(z.object({ day: z.number(), theme: z.string().max(140), items: z.array(Item).min(1).max(8) })).min(1).max(7),
  tips: z.array(z.string().max(240)).max(8).default([]),
});

export async function POST(req: Request) {
  try {
    const dev = await identity(req);
    if (!aiConfigured()) throw new AppError('NOT_CONFIGURED', 'GEMINI_API_KEY is not set on the server.');
    burstLimit(`t:${dev}`, 4);
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new AppError('BAD_REQUEST', 'Invalid request body');
    const { language, destination, lat, lon, days, pace, interests } = parsed.data;

    const key = `trip1:${language}:${destination.toLowerCase()}:${days}:${pace}:${[...interests].sort().join(',')}`;
    const plan = await cached(key, 3 * 86400, async () => {
      const limit = Number(process.env.AI_DAILY_LIMIT_PER_DEVICE) || 30;
      if (supabaseConfigured()) {
        const u = await db().rpc('increment_ai_usage', { p_device: dev, p_limit: limit });
        if (!u.error && u.data === -1) throw new AppError('RATE_LIMITED', 'Daily AI limit reached', 3600);
      }
      const wiki = await getWikiInfo({ name: destination, lat: lat ?? 0, lon: lon ?? 0, lang: 'en' }).catch(() => null);
      const system = [
        'You are TripZen\'s trip planner. Reply with ONE JSON object and nothing else.',
        `Write every text value in ${LANG_NAME[language]}.`,
        'JSON shape: {"title":string,"summary":string,"bestTime":string,"days":[{"day":number,"theme":string,"items":[{"time":string,"title":string,"description":string,"area":string}]}],"tips":[string]}.',
        `Plan exactly ${days} day(s) for a ${pace} pace: ${pace === 'relaxed' ? '2-3' : pace === 'packed' ? '5-6' : '3-4'} items per day, in a sensible geographic order, with "time" like "Morning", "Afternoon", "Evening" or "09:00".`,
        'Use only real, well-known places and experiences. Do NOT invent opening hours, ticket prices, phone numbers or addresses. If unsure about a detail, leave it out.',
        'Descriptions are 1-2 short sentences. Add 3-5 practical tips (transport, etiquette, safety, best time). Keep it concise.',
        interests.length ? `Focus on these interests: ${interests.join(', ')}.` : 'Mix the top highlights with food and local culture.',
        wiki ? `Background about ${destination} (Wikipedia):\n${wiki.extract.slice(0, 1200)}` : '',
      ].filter(Boolean).join('\n');
      const raw = await geminiProvider.generate(system, [{ role: 'user', text: `Plan a ${days}-day trip to ${destination}.` }],
        { maxTokens: 700 + days * 650, json: true, attemptTimeoutMs: 25_000, totalMs: 40_000 });
      let json: unknown;
      try { json = JSON.parse(raw.replace(/^```json\s*|```$/g, '')); } catch { throw new AppError('UPSTREAM', 'The planner returned an unreadable plan. Please try again.'); }
      const checked = Plan.safeParse(json);
      if (!checked.success) throw new AppError('UPSTREAM', 'The planner returned an incomplete plan. Please try again.');
      return { ...checked.data, destination, days_count: days, grounded: !!wiki };
    });
    return ok({ plan });
  } catch (e) { return fail(e); }
}
