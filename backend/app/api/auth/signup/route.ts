import { z } from 'zod';
import { fail, ok, AppError } from '@/lib/errors';
import { authClient, sessionPayload } from '@/lib/auth';
import { burstLimit } from '@/lib/ratelimit';

const Body = z.object({ email: z.string().email().max(200), password: z.string().min(8).max(72) });

export async function POST(req: Request) {
  try {
    burstLimit(`signup:${req.headers.get('x-forwarded-for') ?? req.headers.get('x-device-id') ?? 'anon'}`, 5);
    const p = Body.safeParse(await req.json().catch(() => null));
    if (!p.success) throw new AppError('BAD_REQUEST', 'Enter a valid email and a password of at least 8 characters.');
    const { data, error } = await authClient().auth.signUp(p.data);
    if (error) throw new AppError('BAD_REQUEST', error.message);
    // With email confirmation enabled in Supabase there is no session until the link is clicked.
    if (!data.session || !data.user) return ok({ needsConfirmation: true });
    return ok(sessionPayload(data.session, data.user));
  } catch (e) { return fail(e); }
}
