import { useEffect, useState } from 'react';
import { placesApi } from '@/services/places';
import { useSettings } from '@/store/settings';
import type { Place } from '@/types';

const memo = new Map<string, { imageUrl: string | null; summary: string | null }>();

/** Lazily enriches a place with a real Wikipedia photo + one-line summary (cached server-side). */
export function usePlaceImage(place: Place, enabled: boolean) {
  const lang = useSettings((s) => s.language);
  const key = `${place.id}:${lang}`;
  const [info, setInfo] = useState(memo.get(key) ?? { imageUrl: place.imageUrl ?? null, summary: place.summary ?? null });
  useEffect(() => {
    if (!enabled || memo.has(key) || place.imageUrl) return;
    let live = true;
    placesApi.details(place.id, lang, place).then(({ place: d }) => {
      const v = { imageUrl: d.imageUrl ?? null, summary: d.intro ? d.intro.split(/(?<=[.!?।])\s/)[0] : null };
      memo.set(key, v); if (live) setInfo(v);
    }).catch(() => { memo.set(key, { imageUrl: null, summary: null }); });
    return () => { live = false; };
  }, [enabled, key, lang, place]);
  return info;
}
