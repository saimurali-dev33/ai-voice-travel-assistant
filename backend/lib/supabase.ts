import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppError } from './errors';

let client: SupabaseClient | null = null;
export const supabaseConfigured = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export function db(): SupabaseClient {
  if (!supabaseConfigured()) throw new AppError('NOT_CONFIGURED', 'Supabase is not configured on the server (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).');
  client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  return client;
}
