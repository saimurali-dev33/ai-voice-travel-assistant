import { getJSON } from './http';
import { cached } from './cache';
import type { WikiInfo } from './types';

/** Wikipedia's `originalimage` can be many MB. Use a 500px standard-size thumbnail instead (falls back to the original when it is already small). */
export function lightImage(s: { originalimage?: { source: string; width?: number }; thumbnail?: { source: string } }): string | null {
  const o = s.originalimage, t = s.thumbnail?.source;
  if (o && (o.width ?? 9999) <= 500) return o.source;
  if (t && /\/\d+px-[^/]+$/.test(t)) return t.replace(/\/\d+px-([^/]+)$/, '/500px-$1');
  return t ?? o?.source ?? null;
}

const WIKI_LANGS = ['en', 'te', 'hi', 'ta', 'kn', 'ml'];
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

async function pickTitle(lang: string, name: string, lat: number, lon: number, wikipediaTag?: string): Promise<string | null> {
  if (wikipediaTag) {
    const [l, ...rest] = wikipediaTag.split(':');
    if (l === lang && rest.length) return rest.join(':');
  }
  // Nearby articles whose title matches the place name
  const geo = await getJSON<{ query?: { geosearch?: { title: string }[] } }>(
    `https://${lang}.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}%7C${lon}&gsradius=1500&gslimit=10&format=json`).catch(() => null);
  const n = norm(name);
  const geoTitles = geo?.query?.geosearch?.map((g) => g.title) ?? [];
  const exactGeo = geoTitles.find((t) => norm(t) === n);
  if (exactGeo) return exactGeo;
  // Text search fallback must match the name exactly to avoid wrong articles
  const s = await getJSON<{ query?: { search?: { title: string }[] } }>(
    `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(name)}&srlimit=3&format=json`).catch(() => null);
  const hit = s?.query?.search?.find((x) => norm(x.title) === n);
  if (hit) return hit.title;
  // Last resort: a nearby article that starts with the name (e.g. "Mysore Palace" for "Mysore Palace, Karnataka")
  return geoTitles.find((t) => n.length >= 6 && norm(t).startsWith(n)) ?? null;
}

async function fetchWiki(lang: string, title: string): Promise<WikiInfo | null> {
  const sum = await getJSON<{ extract?: string; originalimage?: { source: string; width?: number }; thumbnail?: { source: string }; content_urls?: { desktop?: { page?: string } }; type?: string; title: string }>(
    `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`).catch(() => null);
  if (!sum?.extract || sum.type === 'disambiguation') return null;
  const full = await getJSON<{ query?: { pages?: Record<string, { extract?: string }> } }>(
    `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exsectionformat=wiki&titles=${encodeURIComponent(title)}&format=json&redirects=1`).catch(() => null);
  const text = Object.values(full?.query?.pages ?? {})[0]?.extract ?? '';
  // Pull a "History"-like section verbatim if one exists (any supported language: match by heading position fallback)
  const m = /\n==\s*(History|Etymology and history|Background|చరిత్ర|इतिहास|வரலாறு|ಇತಿಹಾಸ|ചരിത്രം)[^=]*==\n([\s\S]*?)(?=\n==[^=]|$)/i.exec(text);
  const history = m ? m[2].replace(/\n=+[^=\n]+=+\n/g, '\n').trim().slice(0, 1800) : null;
  return {
    title: sum.title, lang, extract: sum.extract.slice(0, 2500), history,
    imageUrl: lightImage(sum),
    url: sum.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title)}`,
  };
}

/** Wikipedia info in the requested language, falling back to English. Cached 7 days. */
export function getWikiInfo(opts: { name: string; lat: number; lon: number; lang: string; wikipediaTag?: string }): Promise<WikiInfo | null> {
  const key = `wiki4:${opts.lang}:${norm(opts.name)}:${opts.lat.toFixed(3)},${opts.lon.toFixed(3)}`;
  return cached(key, 7 * 86400, async () => {
    const langs = [opts.lang, 'en'].filter((l, i, a) => WIKI_LANGS.includes(l) && a.indexOf(l) === i);
    for (const l of langs) {
      const title = await pickTitle(l, opts.name, opts.lat, opts.lon, opts.wikipediaTag).catch(() => null);
      if (title) { const info = await fetchWiki(l, title); if (info) return info; }
    }
    return null;
  });
}

export const firstSentences = (text: string, from: number, count: number) =>
  (text.match(/[^.!?।]+[.!?।]+/g) ?? []).slice(from, from + count).map((s) => s.trim());
