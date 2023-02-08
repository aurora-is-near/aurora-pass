import AsyncStorage from "@react-native-async-storage/async-storage"
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@env"
import { createClient } from "@supabase/supabase-js"
import "react-native-url-polyfill/auto"

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  localStorage: AsyncStorage,
  detectSessionInUrl: false,
})

export default supabase
