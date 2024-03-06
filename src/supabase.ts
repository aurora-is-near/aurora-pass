import AsyncStorage from "@react-native-async-storage/async-storage"
import { createClient } from "@supabase/supabase-js"
import { env } from "./env"
import { logger } from "./logger"

logger.debug(`Supabase URL: ${env.SUPABASE_URL}`)

export const supabase = () =>
  createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: {
      detectSessionInUrl: false,
      storageKey: "aurorapass",
      storage: AsyncStorage,
      persistSession: true,
      autoRefreshToken: true,
    },
  })
