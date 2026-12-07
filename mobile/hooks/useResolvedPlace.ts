import { usePlaces } from '@/store/places';
import type { Place } from '@/types';

/** Resolves a route id to a Place from memory/saved/recent (works offline). */
export function useResolvedPlace(id: string | undefined): Place | undefined {
  const decoded = id ? decodeURIComponent(id) : undefined;
  return usePlaces((s) => (decoded ? s.session[decoded] ?? s.saved.find((r) => r.place.id === decoded)?.place ?? s.recent.find((r) => r.place.id === decoded)?.place : undefined));
}
