import { z } from 'zod';
import { fail, ok, AppError } from '@/lib/errors';
import { authClient, sessionPayload } from '@/lib/auth';
import { burstLimit } from '@/lib/ratelimit';

const Body = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(72) });

export async function POST(req: Request) {
  try {
    burstLimit(`login:${req.headers.get('x-forwarded-for') ?? req.headers.get('x-device-id') ?? 'anon'}`, 10);
    const p = Body.safeParse(await req.json().catch(() => null));
    if (!p.success) throw new AppError('BAD_REQUEST', 'Enter your email and password.');
    const { data, error } = await authClient().auth.signInWithPassword(p.data);
    if (error || !data.session) throw new AppError('UNAUTHORIZED', 'Incorrect email or password.');
    return ok(sessionPayload(data.session, data.user));
  } catch (e) { return fail(e); }
}
