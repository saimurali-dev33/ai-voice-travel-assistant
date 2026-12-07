import { fail, ok, AppError } from '@/lib/errors';
import { identity } from '@/lib/auth';
import { db } from '@/lib/supabase';

type Table = 'saved_places' | 'recent_places';
const tableOf = (u: URL): Table => (u.searchParams.get('kind') === 'recent' ? 'recent_places' : 'saved_places');
const tsCol = (t: Table) => (t === 'saved_places' ? 'saved_at' : 'explored_at');

export async function GET(req: Request) {
  try {
    const dev = await identity(req); const t = tableOf(new URL(req.url));
    const { data, error } = await db().from(t).select(`place, ${tsCol(t)}`).eq('device_id', dev).order(tsCol(t), { ascending: false }).limit(100);
    if (error) throw new AppError('UPSTREAM', error.message);
    return ok({ items: (data ?? []).map((r: Record<string, unknown>) => ({ place: r.place, at: new Date(r[tsCol(t)] as string).getTime() })) });
  } catch (e) { return fail(e); }
}

export async function POST(req: Request) {
  try {
    const dev = await identity(req); const t = tableOf(new URL(req.url));
    const { place } = await req.json();
    if (!place?.id) throw new AppError('BAD_REQUEST', 'Missing place');
    const { error } = await db().from(t).upsert({ device_id: dev, place_id: place.id, place, [tsCol(t)]: new Date().toISOString() });
    if (error) throw new AppError('UPSTREAM', error.message);
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}

export async function DELETE(req: Request) {
  try {
    const dev = await identity(req); const u = new URL(req.url); const t = tableOf(u);
    const id = u.searchParams.get('id');
    let q = db().from(t).delete().eq('device_id', dev);
    if (id) q = q.eq('place_id', id);
    const { error } = await q;
    if (error) throw new AppError('UPSTREAM', error.message);
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}
