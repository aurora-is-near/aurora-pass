import AsyncStorage from "@react-native-async-storage/async-storage"
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@env"
import { createClient } from "@supabase/supabase-js"

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    detectSessionInUrl: false,
    storageKey: 'aurorapass',
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
