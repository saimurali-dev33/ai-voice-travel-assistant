import { fail, ok, AppError } from '@/lib/errors';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/supabase';

/** Permanently deletes the account and all its data. */
export async function DELETE(req: Request) {
  try {
    const user = await requireUser(req); const uid = `u_${user.id}`;
    for (const t of ['saved_places', 'recent_places', 'preferences', 'ai_usage']) await db().from(t).delete().eq('device_id', uid);
    const { error } = await db().auth.admin.deleteUser(user.id);
    if (error) throw new AppError('UPSTREAM', error.message);
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}
