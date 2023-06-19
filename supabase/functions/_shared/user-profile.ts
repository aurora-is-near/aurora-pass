import { getSupabaseClient } from "../_shared/supabase.ts"

export const getUserProfile = async (req: Request) => {
  const supabaseClient = getSupabaseClient(req);
  const {
    data: { user },
  } = await supabaseClient.auth.getUser()

  return supabaseClient
    .from('profile')
    .select()
    .eq('user_guid', user.id)
    .single();
}
