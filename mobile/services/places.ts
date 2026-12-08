import { apiFetch } from './api';
import type { ChatMessage, Coords, GuideReply, LanguageCode, Place, PlaceDetails } from '@/types';

/** Thin client for the backend. The provider behind it (Photon/Overpass/Wikipedia) is a server concern. */
export const placesApi = {
  search: (q: string, lang: LanguageCode, near?: Coords | null, signal?: AbortSignal) =>
    apiFetch<{ results: Place[] }>(
      `/api/search?q=${encodeURIComponent(q)}&lang=${lang}${near ? `&lat=${near.lat}&lon=${near.lon}` : ''}`,
      { signal },
    ),
  nearby: (c: Coords, opts: { radius?: number; group?: string; lang: LanguageCode }, signal?: AbortSignal) =>
    apiFetch<{ results: Place[] }>(
      `/api/nearby?lat=${c.lat}&lon=${c.lon}&radius=${opts.radius ?? 2500}&lang=${opts.lang}${opts.group ? `&group=${opts.group}` : ''}`,
      { signal },
    ),
  details: (id: string, lang: LanguageCode, hint?: Place, signal?: AbortSignal) =>
    apiFetch<{ place: PlaceDetails }>(
      `/api/place?id=${encodeURIComponent(id)}&lang=${lang}${hint ? `&name=${encodeURIComponent(hint.name)}&lat=${hint.lat}&lon=${hint.lon}` : ''}`,
      { signal },
    ),
  popular: (lang: LanguageCode, signal?: AbortSignal) =>
    apiFetch<{ results: Place[] }>(`/api/popular?lang=${lang}`, { signal }),
  guide: (place: Place, language: LanguageCode, messages: Pick<ChatMessage, 'role' | 'text'>[], signal?: AbortSignal) =>
    apiFetch<GuideReply>('/api/guide', {
      method: 'POST',
      body: {
        language,
        place: { id: place.id, name: place.name, address: place.address, lat: place.lat, lon: place.lon, category: place.category },
        messages,
      },
      signal,
      retries: 0,
    }),
};

export interface TripRequest { destination: string; lat?: number; lon?: number; days: number; pace: 'relaxed' | 'balanced' | 'packed'; interests: string[]; language: LanguageCode }
export const tripApi = {
  plan: (r: TripRequest, signal?: AbortSignal) =>
    apiFetch<{ plan: import('@/types').TripPlan }>('/api/trip', { method: 'POST', body: r, signal, retries: 0, timeoutMs: 58_000 }).then((x) => x.plan),
};
