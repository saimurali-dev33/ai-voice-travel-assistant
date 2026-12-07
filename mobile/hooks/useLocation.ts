import { useCallback, useEffect, useState } from 'react';
import type { Coords } from '@/types';
import { getCurrentCoords, getPermission, requestPermission, type LocationPermission } from '@/services/location';

let shared: Coords | null = null;

/** Never prompts on mount; call `request()` from a user action ("ask only when needed"). */
export function useLocation() {
  const [permission, setPermission] = useState<LocationPermission>('undetermined');
  const [coords, setCoords] = useState<Coords | null>(shared);
  const [locating, setLocating] = useState(false);

  const fetchCoords = useCallback(async () => {
    setLocating(true);
    const c = await getCurrentCoords();
    if (c) { shared = c; setCoords(c); }
    setLocating(false);
    return c;
  }, []);

  useEffect(() => {
    getPermission().then((p) => { setPermission(p); if (p === 'granted' && !shared) fetchCoords(); });
  }, [fetchCoords]);

  const request = useCallback(async () => {
    const p = await requestPermission();
    setPermission(p);
    if (p === 'granted') return fetchCoords();
    return null;
  }, [fetchCoords]);

  return { permission, coords, locating, request, refresh: fetchCoords };
}
