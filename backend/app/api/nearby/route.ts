import { fail, ok, AppError } from '@/lib/errors';
import { locationProvider } from '@/lib/provider';
import { cached } from '@/lib/cache';
import { burstLimit } from '@/lib/ratelimit';

export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const lat = parseFloat(u.searchParams.get('lat') ?? ''), lon = parseFloat(u.searchParams.get('lon') ?? '');
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new AppError('BAD_REQUEST', 'Invalid coordinates');
    burstLimit(`n:${req.headers.get('x-device-id') ?? 'anon'}`, 20);
    const radius = Math.min(Math.max(parseInt(u.searchParams.get('radius') ?? '2500'), 200), 10000);
    const group = u.searchParams.get('group') ?? 'all';
    // Round coords (~1.1km grid... 2 decimals) so nearby users share cache entries.
    const key = `nearby:${lat.toFixed(2)},${lon.toFixed(2)}:${radius}:${group}`;
    const raw = await cached(key, 2 * 3600, () => locationProvider.nearby(lat, lon, radius, group));
    const R = 6371, rad = (d: number) => (d * Math.PI) / 180;
    const results = raw.map((p) => {
      const a = Math.sin(rad(p.lat - lat) / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(p.lat)) * Math.sin(rad(p.lon - lon) / 2) ** 2;
      return { ...p, distanceKm: 2 * R * Math.asin(Math.sqrt(a)) };
    }).sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 40);
    return ok({ results }, 60);
  } catch (e) { return fail(e); }
}
