import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiError } from '@/services/api';

export interface AsyncState<T> { data: T | null; loading: boolean; error: ApiError | null; reload: () => void }

/**
 * Runs `fn` when deps change; aborts stale requests; exposes reload for retry buttons.
 * With `cacheKey`, the last good result is saved on the device and shown immediately next time
 * (stale-while-revalidate), so screens open instantly even on a slow connection.
 */
export function useAsync<T>(fn: ((signal: AbortSignal) => Promise<T>) | null, deps: unknown[], cacheKey?: string | null): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!fn);
  const [error, setError] = useState<ApiError | null>(null);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn); fnRef.current = fn;

  useEffect(() => {
    const f = fnRef.current;
    if (!f) { setLoading(false); return; }
    const ctrl = new AbortController();
    let shown = false; // true once cached data is on screen
    setLoading(true); setError(null);
    if (cacheKey) {
      AsyncStorage.getItem(`cache:${cacheKey}`).then((raw) => {
        if (!raw || ctrl.signal.aborted) return;
        try { setData(JSON.parse(raw) as T); setLoading(false); shown = true; } catch { /* ignore bad cache */ }
      }).catch(() => {});
    }
    f(ctrl.signal)
      .then((d) => { if (!ctrl.signal.aborted) { setData(d); setLoading(false); if (cacheKey) AsyncStorage.setItem(`cache:${cacheKey}`, JSON.stringify(d)).catch(() => {}); } })
      .catch((e) => { if (!ctrl.signal.aborted) { if (!shown) setError(e instanceof ApiError ? e : new ApiError('UNKNOWN', String(e))); setLoading(false); } });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, cacheKey]);

  return { data, loading, error, reload: useCallback(() => setTick((t) => t + 1), []) };
}
