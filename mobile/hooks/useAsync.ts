import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/services/api';

export interface AsyncState<T> { data: T | null; loading: boolean; error: ApiError | null; reload: () => void }

/** Runs `fn` when deps change; aborts stale requests; exposes reload for retry buttons. */
export function useAsync<T>(fn: ((signal: AbortSignal) => Promise<T>) | null, deps: unknown[]): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!fn);
  const [error, setError] = useState<ApiError | null>(null);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn); fnRef.current = fn;

  useEffect(() => {
    const f = fnRef.current;
    if (!f) { setLoading(false); return; }
    const ctrl = new AbortController();
    setLoading(true); setError(null);
    f(ctrl.signal)
      .then((d) => { if (!ctrl.signal.aborted) { setData(d); setLoading(false); } })
      .catch((e) => { if (!ctrl.signal.aborted) { setError(e instanceof ApiError ? e : new ApiError('UNKNOWN', String(e))); setLoading(false); } });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { data, loading, error, reload: useCallback(() => setTick((t) => t + 1), []) };
}
