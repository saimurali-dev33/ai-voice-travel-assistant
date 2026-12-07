import { fail, ok, AppError, deviceId } from '@/lib/errors';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/supabase';

/** Moves this device's guest saved/recent places into the signed-in account (needs bearer token + x-device-id). */
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const dev = deviceId(req); const uid = `u_${user.id}`;
    for (const t of ['saved_places', 'recent_places'] as const) {
      const { data, error } = await db().from(t).select('*').eq('device_id', dev);
      if (error) throw new AppError('UPSTREAM', error.message);
      if (!data?.length) continue;
      // Keep anything already in the account; only add guest rows that aren't there yet.
      const { error: e2 } = await db().from(t).upsert(data.map((r: any) => ({ ...r, device_id: uid })), { onConflict: 'device_id,place_id', ignoreDuplicates: true });
      if (e2) throw new AppError('UPSTREAM', e2.message);
      await db().from(t).delete().eq('device_id', dev);
    }
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}
