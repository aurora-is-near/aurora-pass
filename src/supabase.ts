import { createClient } from "@supabase/supabase-js"
import { env } from "./env"
import { logger } from "./logger"
import { KeyValueStorage } from "./key-value-storage"

logger.debug(`Supabase URL: ${env.SUPABASE_URL}`)

export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    detectSessionInUrl: false,
    storageKey: "aurorapass",
    storage: KeyValueStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
})
