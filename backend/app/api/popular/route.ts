import { fail, ok } from '@/lib/errors';
import { POPULAR } from '@/lib/popular';
import { getWikiInfo, firstSentences } from '@/lib/wiki';
import type { Place } from '@/lib/types';

export async function GET(req: Request) {
  try {
    const lang = new URL(req.url).searchParams.get('lang') ?? 'en';
    const results: Place[] = await Promise.all(POPULAR.map(async (d) => {
      const w = await getWikiInfo({ name: d.name, lat: d.lat, lon: d.lon, lang, wikipediaTag: `en:${d.name.replace(/ /g, '_')}` }).catch(() => null);
      return { id: `pop:${d.name}`, name: d.name, address: d.country, lat: d.lat, lon: d.lon, category: 'destination',
        imageUrl: w?.imageUrl ?? null, summary: w ? firstSentences(w.extract, 0, 1)[0] ?? null : null };
    }));
    return ok({ results }, 3600);
  } catch (e) { return fail(e); }
}
