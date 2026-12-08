import { API_URL, MAX_RETRIES, REQUEST_TIMEOUT_MS } from '@/constants/config';
import type { ApiErrorCode } from '@/types';
import { getDeviceId } from './device';
import { authService } from './auth';

export class ApiError extends Error {
  constructor(public code: ApiErrorCode, message: string, public status?: number, public retryAfter?: number) {
    super(message);
  }
  /** i18n key for a friendly message */
  get i18nKey(): string {
    switch (this.code) {
      case 'NETWORK': return 'errors.network';
      case 'TIMEOUT': return 'errors.timeout';
      case 'RATE_LIMITED': return 'errors.rateLimited';
      case 'QUOTA_EXCEEDED': return 'errors.quota';
      case 'NOT_CONFIGURED': return 'errors.notConfigured';
      case 'UPSTREAM': return 'errors.upstream';
      case 'NOT_FOUND': return 'errors.notFound';
      default: return 'errors.unknown';
    }
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Opts {
  method?: 'GET' | 'POST' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  retries?: number;
  timeoutMs?: number;
}

export async function apiFetch<T>(path: string, opts: Opts = {}): Promise<T> {
  const method = opts.method ?? 'GET';
  const maxRetries = opts.retries ?? (method === 'GET' ? MAX_RETRIES : 0);
  const deviceId = await getDeviceId();
  let lastErr: ApiError | null = null;
  let refreshedOn401 = false;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (attempt > 0) await sleep(400 * 2 ** (attempt - 1));
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? REQUEST_TIMEOUT_MS);
    const onAbort = () => ctrl.abort();
    opts.signal?.addEventListener('abort', onAbort);
    try {
      const token = await authService.accessToken(); // null for guests
      const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: { 'content-type': 'application/json', 'x-device-id': deviceId, ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: ctrl.signal,
      });
      if (res.ok) return (await res.json()) as T;
      // Token rejected: refresh once and retry (a failed refresh signs out locally, so the retry runs as guest).
      if (res.status === 401 && token && !refreshedOn401) { refreshedOn401 = true; await authService.refresh(); attempt--; continue; }
      let code: ApiErrorCode = 'UNKNOWN';
      let message = `HTTP ${res.status}`;
      try {
        const j = await res.json();
        if (j?.error?.code) code = j.error.code;
        if (j?.error?.message) message = j.error.message;
      } catch { /* non-JSON error */ }
      const retryAfter = Number(res.headers.get('retry-after')) || undefined;
      lastErr = new ApiError(code, message, res.status, retryAfter);
      // Only retry transient upstream failures.
      if (res.status < 500 || code === 'NOT_CONFIGURED') throw lastErr;
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status && (e.status < 500 || e.code === 'NOT_CONFIGURED')) throw e;
        lastErr = e;
      } else if (opts.signal?.aborted) {
        throw new ApiError('UNKNOWN', 'aborted');
      } else if ((e as Error)?.name === 'AbortError') {
        lastErr = new ApiError('TIMEOUT', 'Request timed out');
      } else {
        lastErr = new ApiError('NETWORK', (e as Error)?.message ?? 'Network error');
      }
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onAbort);
    }
  }
  throw lastErr ?? new ApiError('UNKNOWN', 'Unknown error');
}
