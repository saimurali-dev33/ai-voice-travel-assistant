import { fail, ok, AppError } from '@/lib/errors';
import { identity } from '@/lib/auth';
import { db } from '@/lib/supabase';

export async function GET(req: Request) {
  try {
    const { data, error } = await db().from('preferences').select('*').eq('device_id', await identity(req)).maybeSingle();
    if (error) throw new AppError('UPSTREAM', error.message);
    return ok({ preferences: data });
  } catch (e) { return fail(e); }
}
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const row = { device_id: await identity(req), language: b.language, theme: b.theme, voice_id: b.voiceId ?? null, speech_rate: b.speechRate, updated_at: new Date().toISOString() };
    const { error } = await db().from('preferences').upsert(row);
    if (error) throw new AppError('UPSTREAM', error.message);
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}
