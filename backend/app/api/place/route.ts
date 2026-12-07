import { fail, ok, AppError } from '@/lib/errors';
import { locationProvider } from '@/lib/provider';
import { getWikiInfo, firstSentences } from '@/lib/wiki';
import type { PlaceDetails } from '@/lib/types';

export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const id = u.searchParams.get('id') ?? '';
    const lang = u.searchParams.get('lang') ?? 'en';
    if (!id) throw new AppError('BAD_REQUEST', 'Missing id');
    let base = id.startsWith('osm:') ? await locationProvider.lookup(id).catch(() => null) : null;
    if (!base) {
      const name = u.searchParams.get('name'), lat = parseFloat(u.searchParams.get('lat') ?? ''), lon = parseFloat(u.searchParams.get('lon') ?? '');
      if (!name || !isFinite(lat) || !isFinite(lon)) throw new AppError('NOT_FOUND', 'Place not found');
      base = { id, name, address: '', lat, lon, category: 'place' };
    }
    const wiki = await getWikiInfo({ name: base.name, lat: base.lat, lon: base.lon, lang, wikipediaTag: base.tags?.wikipedia });
    const details: PlaceDetails = {
      ...base,
      imageUrl: wiki?.imageUrl ?? null,
      intro: wiki ? firstSentences(wiki.extract, 0, 3).join(' ') : null,
      history: wiki?.history ?? null,
      // Facts are verbatim later sentences from the Wikipedia lead, never generated.
      facts: wiki ? firstSentences(wiki.extract, 3, 4) : [],
      sources: wiki ? [{ title: `Wikipedia: ${wiki.title}`, url: wiki.url }] : [],
      grounded: !!wiki,
    };
    return ok({ place: details }, 300);
  } catch (e) { return fail(e); }
}
