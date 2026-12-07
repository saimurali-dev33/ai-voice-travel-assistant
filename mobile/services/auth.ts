import * as SecureStore from 'expo-secure-store';
import { API_URL, REQUEST_TIMEOUT_MS } from '@/constants/config';
import { getDeviceId } from './device';

const KEY = 'exploremate.session';
export interface Session { accessToken: string; refreshToken: string; expiresAt: number }
export interface AuthUser { id: string; email: string | null }
interface Payload { session: Session; user: AuthUser }

let session: Session | null = null;
let loaded = false;
let refreshing: Promise<Session | null> | null = null;
/** Set by the store so the UI learns when the session was dropped (refresh token rejected). */
export const hooks: { onExpired?: () => void } = {};

async function load() {
  if (loaded) return;
  loaded = true;
  try { const raw = await SecureStore.getItemAsync(KEY); session = raw ? JSON.parse(raw) : null; } catch { session = null; }
}
async function persist(s: Session | null) {
  session = s;
  try { s ? await SecureStore.setItemAsync(KEY, JSON.stringify(s)) : await SecureStore.deleteItemAsync(KEY); } catch { /* keep in memory */ }
}

/** Plain fetch to the auth endpoints; throws Error with a user-readable message. */
async function post<T>(path: string, body: unknown, token?: string, method = 'POST'): Promise<T> {
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method, signal: ctrl.signal,
      headers: { 'content-type': 'application/json', 'x-device-id': await getDeviceId(), ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const j = await res.json().catch(() => null);
    if (!res.ok) throw Object.assign(new Error(j?.error?.message ?? `HTTP ${res.status}`), { status: res.status });
    return j as T;
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw new Error('Request timed out. Please try again.');
    throw e;
  } finally { clearTimeout(timer); }
}

export const authService = {
  async current(): Promise<Session | null> { await load(); return session; },

  /** Access token, refreshed if it expires within a minute. Null for guests. */
  async accessToken(): Promise<string | null> {
    await load();
    if (!session) return null;
    if (session.expiresAt - Date.now() > 60_000) return session.accessToken;
    return (await authService.refresh())?.accessToken ?? null;
  },

  /** Single-flight refresh. Signs the user out locally if the refresh token is rejected. */
  refresh(): Promise<Session | null> {
    refreshing ??= (async () => {
      await load();
      if (!session) return null;
      try {
        const r = await post<Payload>('/api/auth/refresh', { refreshToken: session.refreshToken });
        await persist(r.session); return r.session;
      } catch (e) {
        if ((e as { status?: number }).status === 401) { await persist(null); hooks.onExpired?.(); } // otherwise (offline) keep the session
        return null;
      } finally { refreshing = null; }
    })();
    return refreshing;
  },

  async signIn(email: string, password: string): Promise<AuthUser> {
    const r = await post<Payload>('/api/auth/login', { email: email.trim(), password });
    await persist(r.session); return r.user;
  },
  /** Returns null when the project requires email confirmation first. */
  async signUp(email: string, password: string): Promise<AuthUser | null> {
    const r = await post<Payload | { needsConfirmation: true }>('/api/auth/signup', { email: email.trim(), password });
    if (!('session' in r)) return null;
    await persist(r.session); return r.user;
  },
  async claimGuestData() { const t = await authService.accessToken(); if (t) await post('/api/auth/claim', null, t); },
  async deleteAccount() { const t = await authService.accessToken(); if (t) await post('/api/auth/account', null, t, 'DELETE'); },
  async clear() { await load(); await persist(null); },
};
