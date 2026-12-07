import { fail, ok, AppError } from '@/lib/errors';
import { locationProvider } from '@/lib/provider';
import { cached } from '@/lib/cache';
import { burstLimit } from '@/lib/ratelimit';

export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const q = (u.searchParams.get('q') ?? '').trim();
    if (q.length < 2 || q.length > 120) throw new AppError('BAD_REQUEST', 'Query must be 2-120 characters');
    burstLimit(`s:${req.headers.get('x-device-id') ?? 'anon'}`, 40);
    const lang = u.searchParams.get('lang') ?? 'en';
    const lat = parseFloat(u.searchParams.get('lat') ?? ''), lon = parseFloat(u.searchParams.get('lon') ?? '');
    const near = isFinite(lat) && isFinite(lon) ? { lat, lon } : undefined;
    const key = `search:${lang}:${q.toLowerCase()}:${near ? `${near.lat.toFixed(1)},${near.lon.toFixed(1)}` : ''}`;
    const results = await cached(key, 6 * 3600, () => locationProvider.search(q, lang, near));
    return ok({ results }, 60);
  } catch (e) { return fail(e); }
}
