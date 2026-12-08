import { db, supabaseConfigured } from './supabase';

// L1: in-process memory (fast, per instance). L2: Supabase place_cache (shared, survives restarts).
const mem = new Map<string, { v: unknown; exp: number }>();

export async function cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = mem.get(key);
  if (hit && hit.exp > now) return hit.v as T;

  if (supabaseConfigured()) {
    try {
      const { data } = await db().from('place_cache').select('value, expires_at').eq('cache_key', key).maybeSingle();
      if (data && new Date(data.expires_at).getTime() > now) {
        mem.set(key, { v: data.value, exp: now + 60_000 });
        return data.value as T;
      }
    } catch { /* cache is best-effort */ }
  }

  const value = await load();
  // An empty result is often a transient upstream miss: remember it only briefly instead of for days.
  if (value == null) ttlSeconds = Math.min(ttlSeconds, 600);
  mem.set(key, { v: value, exp: now + Math.min(ttlSeconds, 600) * 1000 });
  if (mem.size > 500) mem.delete(mem.keys().next().value!);
  if (supabaseConfigured()) {
    db().from('place_cache')
      .upsert({ cache_key: key, value, expires_at: new Date(now + ttlSeconds * 1000).toISOString() })
      .then(() => {}, () => {});
  }
  return value;
}
