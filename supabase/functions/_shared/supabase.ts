import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export const getSupabaseClient = (req: Request) => createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_ANON_KEY') ?? '',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: req.headers.get('Authorization')!
      }
    }
  }
);
