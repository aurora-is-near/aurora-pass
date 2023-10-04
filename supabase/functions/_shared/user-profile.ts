import { getSupabaseClient } from "../_shared/supabase.ts"

export const getUserProfile = async (req: Request) => {
  const supabaseClient = getSupabaseClient(req);
  const {
    data: { user },
  } = await supabaseClient.auth.getUser()

  const { data, error } = await supabaseClient
    .from('profile')
    .select()
    .eq('user_guid', user.id)
    .single();

  if (error) {
    throw error;
  }

  if (!data.borealis_api_token) {
    throw new Error('No Borealis API token found for user');
  }

  return data;
}
