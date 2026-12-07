import { getJSON } from '../http';
import { AppError } from '../errors';
import type { LocationProvider, Place } from '../types';

const PHOTON = process.env.PHOTON_URL || 'https://photon.komoot.io';
// Public Overpass instances are often overloaded. Query the primary, and if it hasn't answered within HEDGE_MS
// start the next mirror too; the first successful answer wins. Setting OVERPASS_URL_OVERRIDE (e.g. a self-hosted instance) uses only that endpoint.
const OVERPASS_MIRRORS = process.env.OVERPASS_URL_OVERRIDE
  ? [process.env.OVERPASS_URL_OVERRIDE]
  : ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const HEDGE_MS = 2500;

async function overpassQuery<T>(query: string, timeoutMs: number, deadlineMs?: number): Promise<T> {
  const init = { method: 'POST', body: `data=${encodeURIComponent(query)}`, headers: { 'content-type': 'application/x-www-form-urlencoded' } };
  const attempts = OVERPASS_MIRRORS.map((url, i) => new Promise<T>((resolve, reject) => {
    setTimeout(() => getJSON<T>(url, init, timeoutMs).then(resolve, reject), i * HEDGE_MS);
  }));
  const race: Promise<T>[] = [Promise.any(attempts)];
  if (deadlineMs) race.push(new Promise<T>((_, rej) => setTimeout(() => rej(new AppError('UPSTREAM', 'Map data timed out')), deadlineMs)));
  try { return await Promise.race(race); } catch (e) {
    if (e instanceof AppError) throw e;
    const detail = ((e as AggregateError).errors ?? []).map((x: unknown) => (x instanceof Error ? x.message : String(x))).join('; ');
    throw new AppError('UPSTREAM', `Map data providers are busy (${detail || 'unreachable'})`);
  }
}
const PHOTON_LANGS = new Set(['en', 'de', 'fr', 'it']); // Photon only localizes these; others return local names.

// Every filter requires a name (unnamed features are dropped later anyway) to keep Overpass queries cheap.
// "all" deliberately excludes restaurants/cafes (dense areas have hundreds); those live under "food".
const GROUPS: Record<string, string[]> = {
  history: ['["historic"]["name"]', '["tourism"~"museum|attraction|artwork"]["name"]', '["amenity"="place_of_worship"]["name"]["wikipedia"]'],
  nature: ['["natural"~"peak|waterfall|beach|cave_entrance|spring"]["name"]', '["leisure"~"park|nature_reserve|garden"]["name"]', '["tourism"~"viewpoint|zoo"]["name"]'],
  food: ['["amenity"~"restaurant|cafe|fast_food|ice_cream"]["name"]'],
  shopping: ['["shop"~"mall|department_store|supermarket|craft|gift"]["name"]', '["amenity"="marketplace"]["name"]'],
  hidden: ['["tourism"~"viewpoint|artwork|gallery"]["name"]', '["historic"~"ruins|monument|memorial|archaeological_site"]["name"]'],
  all: ['["tourism"~"attraction|museum|viewpoint|gallery|zoo"]["name"]', '["historic"]["name"]', '["leisure"~"park|garden"]["name"]', '["natural"~"beach|waterfall|peak"]["name"]'],
};

function groupOf(tags: Record<string, string>): Place['categoryGroup'] {
  if (tags.historic || tags.tourism === 'museum' || tags.amenity === 'place_of_worship') return 'history';
  if (tags.natural || tags.leisure || tags.tourism === 'viewpoint') return 'nature';
  if (/restaurant|cafe|fast_food|ice_cream/.test(tags.amenity ?? '')) return 'food';
  if (tags.shop || tags.amenity === 'marketplace') return 'shopping';
  return 'other' as never;
}
const pretty = (s: string) => s.replace(/_/g, ' ');
const categoryOf = (t: Record<string, string>) =>
  pretty(t.tourism || t.historic || t.amenity || t.natural || t.leisure || t.shop || t.place || t.boundary || 'place');

function addressOf(t: Record<string, string>): string {
  const street = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ');
  return [street, t['addr:suburb'], t['addr:city'] || t['addr:town'] || t['addr:village'], t['addr:state'], t['addr:country']].filter(Boolean).join(', ');
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: Record<string, string | number | undefined> & { osm_id: number; osm_type: string };
}


// --- Fallback when every Overpass server is down/overloaded: Wikipedia GeoSearch (fast, stable, no key). ---
const WIKI_SKIP = /school|college|university|hospital|clinic|railway|metro|bus stop|station|bank|company|institute|village|neighbourhood|neighborhood|locality|suburb|district|town in|city in|ward|colony|census|airport|road|highway|junction/i;
const WIKI_GROUPS: Record<string, RegExp> = {
  history: /fort|palace|temple|monument|museum|historic|mosque|church|tomb|ruins|shrine|cathedral|mausoleum|archaeolog|heritage|gate|tower|memorial/i,
  nature: /park|lake|beach|garden|hill|waterfall|sanctuary|forest|reservoir|island|river|zoo|peak|cave|valley|nature/i,
  hidden: /ruins|monument|memorial|archaeolog|gallery|viewpoint|artwork/i,
};

async function wikiNearby(lat: number, lon: number, radius: number, group: string): Promise<Place[]> {
  const r = Math.min(Math.max(radius, 500), 10_000);
  const data = await getJSON<{ query?: { pages?: Record<string, { pageid: number; title: string; description?: string; coordinates?: { lat: number; lon: number }[]; thumbnail?: { source: string } }> } }>(
    `https://en.wikipedia.org/w/api.php?action=query&format=json&generator=geosearch&ggscoord=${lat}%7C${lon}&ggsradius=${r}&ggslimit=50&prop=coordinates%7Cdescription%7Cpageimages&piprop=thumbnail&pithumbsize=400&colimit=50`, {}, 10_000);
  const want = WIKI_GROUPS[group];
  const out: Place[] = [];
  for (const pg of Object.values(data.query?.pages ?? {})) {
    const c = pg.coordinates?.[0]; if (!c) continue;
    const desc = pg.description ?? '';
    if (WIKI_SKIP.test(desc) || WIKI_SKIP.test(pg.title)) continue;
    const text = `${pg.title} ${desc}`;
    if (want && !want.test(text)) continue;
    const cg = WIKI_GROUPS.history.test(text) ? 'history' : WIKI_GROUPS.nature.test(text) ? 'nature' : 'other';
    out.push({
      id: `wiki:en:${pg.pageid}`, name: pg.title, address: '', lat: c.lat, lon: c.lon,
      category: desc ? pretty(desc.split(/[,;(]/)[0].trim().slice(0, 40)) : 'Attraction', categoryGroup: cg, imageUrl: pg.thumbnail?.source ?? null,
    });
  }
  return out;
}

export const osmProvider: LocationProvider = {
  async search(q, lang, near) {
    const params = new URLSearchParams({ q, limit: '10' });
    if (PHOTON_LANGS.has(lang)) params.set('lang', lang);
    if (near) { params.set('lat', String(near.lat)); params.set('lon', String(near.lon)); }
    const data = await getJSON<{ features: PhotonFeature[] }>(`${PHOTON}/api/?${params}`);
    const seen = new Set<string>();
    const out: Place[] = [];
    for (const f of data.features) {
      const p = f.properties; if (!p.name) continue;
      const id = `osm:${p.osm_type}:${p.osm_id}`;
      if (seen.has(id)) continue; seen.add(id);
      const addr = [p.street && `${p.housenumber ? p.housenumber + ' ' : ''}${p.street}`, p.district, p.city, p.state, p.country].filter(Boolean) as string[];
      out.push({
        id, name: String(p.name), address: addr.join(', '), lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1],
        category: pretty(String(p.osm_value ?? p.type ?? 'place')),
        categoryGroup: groupOf({ [String(p.osm_key)]: String(p.osm_value) }),
      });
    }
    return out;
  },

  async nearby(lat, lon, radius, group = 'all') {
    const filters = GROUPS[group] ?? GROUPS.all;
    const body = `[out:json][timeout:12];(${filters.map((f) => `nwr${f}(around:${radius},${lat},${lon});`).join('')});out center tags qt 80;`;
    let data: { elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[] };
    try {
      data = await overpassQuery<typeof data>(body, 14_000);
    } catch (e) {
      console.error('[nearby] Overpass unavailable, using Wikipedia fallback:', e instanceof Error ? e.message.slice(0, 200) : e);
      const fallback = await wikiNearby(lat, lon, radius, group).catch(() => []);
      if (fallback.length) return fallback;
      throw e;
    }
    const out: Place[] = [];
    for (const e of data.elements) {
      const t = e.tags ?? {}; const name = t.name; const c = e.center ?? (e.lat != null ? { lat: e.lat, lon: e.lon! } : null);
      if (!name || !c) continue;
      out.push({
        id: `osm:${e.type[0].toUpperCase()}:${e.id}`, name, address: addressOf(t), lat: c.lat, lon: c.lon,
        category: categoryOf(t), categoryGroup: groupOf(t),
        tags: Object.fromEntries(Object.entries(t).filter(([k]) => /^(wikipedia|wikidata|website|cuisine|opening_hours)$/.test(k))),
      });
    }
    return out;
  },

  async lookup(id) {
    const m = /^osm:([NWR]):(\d+)$/.exec(id); if (!m) return null;
    const body = `[out:json][timeout:15];${m[1] === 'N' ? 'node' : m[1] === 'W' ? 'way' : 'relation'}(${m[2]});out center tags;`;
    const data = await overpassQuery<{ elements: { lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[] }>(body, 6_000, 2_000); // lookups only enrich; never let them stall a response
    const e = data.elements[0]; if (!e) return null;
    const t = e.tags ?? {}; const c = e.center ?? (e.lat != null ? { lat: e.lat, lon: e.lon! } : null); if (!c) return null;
    return { id, name: t.name ?? 'Unnamed place', address: addressOf(t), lat: c.lat, lon: c.lon, category: categoryOf(t), categoryGroup: groupOf(t),
      tags: Object.fromEntries(Object.entries(t).filter(([k]) => /^(wikipedia|wikidata|website|cuisine|opening_hours)$/.test(k))) };
  },
};
