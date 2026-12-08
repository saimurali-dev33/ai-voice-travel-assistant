import { NextResponse } from 'next/server';

export type Code = 'BAD_REQUEST' | 'UNAUTHORIZED' | 'NOT_FOUND' | 'RATE_LIMITED' | 'QUOTA_EXCEEDED' | 'NOT_CONFIGURED' | 'UPSTREAM' | 'UNKNOWN';
const STATUS: Record<Code, number> = { BAD_REQUEST: 400, UNAUTHORIZED: 401, NOT_FOUND: 404, RATE_LIMITED: 429, QUOTA_EXCEEDED: 429, NOT_CONFIGURED: 503, UPSTREAM: 502, UNKNOWN: 500 };

export class AppError extends Error {
  constructor(public code: Code, message: string, public retryAfter?: number) { super(message); }
}

export function fail(e: unknown) {
  const err = e instanceof AppError ? e : new AppError('UNKNOWN', e instanceof Error ? e.message : 'Unknown error');
  if (!(e instanceof AppError)) console.error(e);
  return NextResponse.json({ error: { code: err.code, message: err.message } }, {
    status: STATUS[err.code],
    headers: err.retryAfter ? { 'retry-after': String(err.retryAfter) } : undefined,
  });
}

/** cacheSeconds > 0 marks a PUBLIC, non-personalised response: the Vercel edge may serve it to everyone (stale-while-revalidate keeps it instant). Never pass it for user data. */
export const ok = (data: unknown, cacheSeconds = 0) =>
  NextResponse.json(data, { headers: cacheSeconds ? { 'cache-control': `public, max-age=${Math.min(cacheSeconds, 300)}, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 12}` } : undefined });

/** Raw anonymous device id (guests). Prefer `identity()` in routes. */
export function deviceId(req: Request): string {
  const id = req.headers.get('x-device-id');
  if (!id || id.length < 8 || id.length > 64) throw new AppError('BAD_REQUEST', 'Missing x-device-id');
  return id;
}
