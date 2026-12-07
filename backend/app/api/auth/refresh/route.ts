import { z } from 'zod';
import { fail, ok, AppError } from '@/lib/errors';
import { authClient, sessionPayload } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const p = z.object({ refreshToken: z.string().min(10) }).safeParse(await req.json().catch(() => null));
    if (!p.success) throw new AppError('BAD_REQUEST', 'Missing refresh token');
    const { data, error } = await authClient().auth.refreshSession({ refresh_token: p.data.refreshToken });
    if (error || !data.session || !data.user) throw new AppError('UNAUTHORIZED', 'Session expired. Please sign in again.');
    return ok(sessionPayload(data.session, data.user));
  } catch (e) { return fail(e); }
}
