import { AppError } from './errors';

// Burst limiter (per instance). The daily AI budget is enforced in Supabase (ai_usage).
const hits = new Map<string, number[]>();
export function burstLimit(key: string, max = 20, windowMs = 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) throw new AppError('RATE_LIMITED', 'Too many requests', Math.ceil((windowMs - (now - arr[0])) / 1000));
  arr.push(now);
  hits.set(key, arr);
}
