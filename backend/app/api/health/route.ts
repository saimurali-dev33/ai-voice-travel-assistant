import { ok } from '@/lib/errors';
import { aiConfigured } from '@/lib/ai';
import { supabaseConfigured } from '@/lib/supabase';
export const GET = () => ok({ status: 'ok', ai: aiConfigured(), supabase: supabaseConfigured() });
