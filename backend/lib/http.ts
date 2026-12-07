import { AppError } from './errors';

export async function getJSON<T>(url: string, init: RequestInit = {}, timeoutMs = 12_000): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      headers: { 'user-agent': process.env.PROVIDER_USER_AGENT || 'ExploreMateAI/0.1', accept: 'application/json', ...(init.headers ?? {}) },
      signal: ctrl.signal,
    });
    if (res.status === 429) throw new AppError('UPSTREAM', 'Data provider rate limit reached');
    if (!res.ok) throw new AppError('UPSTREAM', `Data provider error ${res.status}`);
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof AppError) throw e;
    throw new AppError('UPSTREAM', 'Data provider unreachable');
  } finally { clearTimeout(t); }
}
