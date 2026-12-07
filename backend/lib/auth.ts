import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppError, deviceId } from './errors';
import { supabaseConfigured } from './supabase';

/** Fresh client per call so auth calls never share session state. Server-side only (service role). */
export function authClient(): SupabaseClient {
  if (!supabaseConfigured()) throw new AppError('NOT_CONFIGURED', 'Supabase is not configured on the server.');
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const bearer = (req: Request) => {
  const h = req.headers.get('authorization');
  return h?.toLowerCase().startsWith('bearer ') ? h.slice(7).trim() : null;
};

/** The signed-in user's id, or throws UNAUTHORIZED. */
export async function requireUser(req: Request): Promise<{ id: string; email: string | null }> {
  const token = bearer(req);
  if (!token) throw new AppError('UNAUTHORIZED', 'Sign in required');
  const { data, error } = await authClient().auth.getUser(token);
  if (error || !data.user) throw new AppError('UNAUTHORIZED', 'Session expired. Please sign in again.');
  return { id: data.user.id, email: data.user.email ?? null };
}

/**
 * Owner key for data rows. Signed-in -> `u_<userId>` (verified token).
 * No token -> the anonymous device id (guest). An invalid token is rejected, never silently downgraded.
 * Stored in the existing `device_id` columns, so no schema change is needed.
 */
export async function identity(req: Request): Promise<string> {
  if (bearer(req)) return `u_${(await requireUser(req)).id}`;
  return deviceId(req);
}

export function sessionPayload(s: { access_token: string; refresh_token: string; expires_at?: number }, user: { id: string; email?: string | null }) {
  return {
    session: { accessToken: s.access_token, refreshToken: s.refresh_token, expiresAt: (s.expires_at ?? 0) * 1000 },
    user: { id: user.id, email: user.email ?? null },
  };
}
