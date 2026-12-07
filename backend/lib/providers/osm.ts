import { getJSON } from '../http';
import type { LocationProvider, Place } from '../types';

const PHOTON = process.env.PHOTON_URL || 'https://photon.komoot.io';
const OVERPASS = process.env.OVERPASS_URL || 'https://overpass-api.de/api/interpreter';
const PHOTON_LANGS = new Set(['en', 'de', 'fr', 'it']); // Photon only localizes these; others return local names.

const GROUPS: Record<string, string[]> = {
  history: ['["historic"]', '["tourism"~"museum|attraction|artwork"]', '["amenity"="place_of_worship"]["name"]["wikipedia"]'],
  nature: ['["natural"~"peak|waterfall|beach|cave_entrance|spring"]', '["leisure"~"park|nature_reserve|garden"]["name"]', '["tourism"~"viewpoint|zoo"]'],
  food: ['["amenity"~"restaurant|cafe|fast_food|ice_cream"]["name"]'],
  shopping: ['["shop"~"mall|department_store|supermarket|craft|gift"]["name"]', '["amenity"="marketplace"]'],
  hidden: ['["tourism"~"viewpoint|artwork|gallery"]["name"]', '["historic"~"ruins|monument|memorial|archaeological_site"]["name"]'],
  all: ['["tourism"~"attraction|museum|viewpoint|gallery|zoo"]["name"]', '["historic"]["name"]', '["amenity"~"restaurant|cafe"]["name"]', '["leisure"~"park|garden"]["name"]'],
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
    const body = `[out:json][timeout:20];(${filters.map((f) => `nwr${f}(around:${radius},${lat},${lon});`).join('')});out center tags 80;`;
    const data = await getJSON<{ elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[] }>(
      OVERPASS, { method: 'POST', body: `data=${encodeURIComponent(body)}`, headers: { 'content-type': 'application/x-www-form-urlencoded' } }, 25_000);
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
    const data = await getJSON<{ elements: { lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[] }>(
      OVERPASS, { method: 'POST', body: `data=${encodeURIComponent(body)}`, headers: { 'content-type': 'application/x-www-form-urlencoded' } }, 20_000);
    const e = data.elements[0]; if (!e) return null;
    const t = e.tags ?? {}; const c = e.center ?? (e.lat != null ? { lat: e.lat, lon: e.lon! } : null); if (!c) return null;
    return { id, name: t.name ?? 'Unnamed place', address: addressOf(t), lat: c.lat, lon: c.lon, category: categoryOf(t), categoryGroup: groupOf(t),
      tags: Object.fromEntries(Object.entries(t).filter(([k]) => /^(wikipedia|wikidata|website|cuisine|opening_hours)$/.test(k))) };
  },
};
