import { z } from 'zod';
import { fail, ok, AppError } from '@/lib/errors';
import { aiConfigured, geminiProvider } from '@/lib/ai';
import { buildSystemPrompt } from '@/lib/prompt';
import { getWikiInfo } from '@/lib/wiki';
import { locationProvider } from '@/lib/provider';
import { cached } from '@/lib/cache';
import { burstLimit } from '@/lib/ratelimit';
import { identity } from '@/lib/auth';
import { db, supabaseConfigured } from '@/lib/supabase';

const Body = z.object({
  language: z.enum(['en', 'te', 'hi', 'ta', 'kn', 'ml']),
  place: z.object({ id: z.string(), name: z.string().max(200), address: z.string().max(300).default(''), lat: z.number(), lon: z.number(), category: z.string().max(80).default('place') }),
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(1500) })).min(1).max(20),
});

export async function POST(req: Request) {
  try {
    const dev = await identity(req);
    if (!aiConfigured()) throw new AppError('NOT_CONFIGURED', 'GEMINI_API_KEY is not set on the server.');
    burstLimit(`g:${dev}`, 10);
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new AppError('BAD_REQUEST', 'Invalid request body');
    const { language, place, messages } = parsed.data;

    // Daily budget per device (Supabase). Skipped with a console note if Supabase isn't configured.
    const limit = Number(process.env.AI_DAILY_LIMIT_PER_DEVICE) || 30;
    let remaining: number | undefined;
    const last = messages[messages.length - 1];
    const answerKey = `guide:${place.id}:${language}:${last.text.trim().toLowerCase()}`;
    const cacheable = messages.length === 1; // only first-turn / suggested questions are shared

    const generate = async () => {
      // Usage counter and the (optional) OSM tag lookup are independent: run them together.
      const usage = supabaseConfigured() ? db().rpc('increment_ai_usage', { p_device: dev, p_limit: limit }) : null;
      const osmP = place.id.startsWith('osm:') ? locationProvider.lookup(place.id).catch(() => null) : Promise.resolve(null);
      const [usageRes, osm] = await Promise.all([usage, osmP]);
      if (usageRes && !usageRes.error) {
        if (usageRes.data === -1) throw new AppError('RATE_LIMITED', 'Daily guide limit reached', 3600);
        remaining = Math.max(0, limit - (usageRes.data as number));
      }
      const wiki = await getWikiInfo({ name: place.name, lat: place.lat, lon: place.lon, lang: language, wikipediaTag: osm?.tags?.wikipedia });
      const system = buildSystemPrompt({ ...place, tags: osm?.tags, wiki, language });
      const reply = await geminiProvider.generate(system, messages);
      return { reply, grounded: !!wiki, sources: wiki ? [{ title: `Wikipedia: ${wiki.title}`, url: wiki.url }] : [] };
    };

    const result = cacheable ? await cached(answerKey, 3 * 86400, generate) : await generate();
    return ok({ ...result, remaining });
  } catch (e) { return fail(e); }
}
