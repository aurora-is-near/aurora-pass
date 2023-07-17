import type { Session, User } from "@supabase/supabase-js"
import React, {
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import * as SecureStore from "expo-secure-store"
import { useQueryClient } from "react-query"
import analytics from "@react-native-firebase/analytics"
import { supabase } from "../supabase"
import { deleteNonces } from "../utils/localNonces"
import { logger } from "../logger"
import { navigate } from "../utils/RootNavigation"

// Update this version number if we change the fundamental structure of the data
// stored in the keychain. This will result in any logged in users being logged
// out, but should help prevent crashes.
const KEYCHAIN_VERSION = 1

interface ISessionContext {
  session: Session | null
  user?: User | null | undefined
  authErrorMessage?: string
  setAuthErrorMessage: Dispatch<SetStateAction<string | undefined>>
  refreshSession: () => Promise<Session | null>
  endSession: () => Promise<void>
  handleAuthCallback: (url: URLSearchParams) => void
  isInitialSessionLoading: boolean
}

type SessionProviderProps = {
  children: React.ReactNode
}

/**
 * @example aurorapass-v1
 * @example aurorapass-v1-dev
 */
const KEYCHAIN_KEY = [
  "aurorapass",
  `v${KEYCHAIN_VERSION}`,
  __DEV__ ? "dev" : null,
]
  .filter((x) => x)
  .join("-")

export const safeParseJSON = (value: string) => {
  try {
    return JSON.parse(value)
  } catch (err) {
    return
  }
}

export const SessionContext = React.createContext<ISessionContext>({
  session: null,
  isInitialSessionLoading: true,
  refreshSession: () =>
    new Promise((resolve) => {
      resolve(null)
    }),
  endSession: () =>
    new Promise((resolve) => {
      resolve()
    }),
  setAuthErrorMessage: () => {},
  handleAuthCallback: () => {},
})

export const SessionProvider: React.FC<SessionProviderProps> = ({
  children,
}) => {
  const [isInitialSessionLoading, setIsInitialSessionLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)
  const [authErrorMessage, setAuthErrorMessage] = useState<string>()
  const queryClient = useQueryClient()

  const refreshSession = useCallback(async () => {
    if (!session) {
      return null
    }

    const {
      data: { session: newSession },
    } = await supabase.auth.setSession(session)

    setSession(newSession)

    return newSession
  }, [session])

  const endSession = useCallback(async () => {
    await supabase.auth.signOut()
    queryClient.clear() // Clear the React Query cache
    await deleteNonces() // Reset local nonces.
    setSession(null)
  }, [queryClient])

  const loadPreviousSession = async () => {
    const keychainValue = await SecureStore.getItemAsync(KEYCHAIN_KEY)

    if (!keychainValue) {
      return supabase.auth.getSession()
    }

    const previousSession: Session = safeParseJSON(keychainValue)

    if (!previousSession) {
      return supabase.auth.getSession()
    }

    return supabase.auth.setSession(previousSession)
  }

  const loadInitialSession = useCallback(async () => {
    let data

    try {
      ;({ data } = await loadPreviousSession())
    } catch (error) {
      logger.error(error)
    }

    if (data) {
      setSession(data.session)
    }

    setIsInitialSessionLoading(false)
  }, [])

  const handleAuthCallback = useCallback(
    async (searchParams: URLSearchParams) => {
      const accessToken = searchParams.get("access_token")
      const refreshToken = searchParams.get("refresh_token")
      const authType = searchParams.get("type")
      const error = searchParams.get("error")
      const errorDescription = searchParams.get("error_description")
      const tokenType = searchParams.get("token_type")

      setAuthErrorMessage(undefined)

      if (error) {
        setAuthErrorMessage(errorDescription ?? "Sign in failed")

        return
      }

      // Only magic links are handled in this way. Social Oauth goes through a
      // different flow. Strangely, on the initial signup we will have
      // `token_type=bearer`, on subsequent logins we will have `type=magiclink`
      if (authType !== "magiclink" && tokenType !== "bearer") {
        return
      }

      if (!accessToken || !refreshToken) {
        logger.error(
          `Auth callback failed as the access or refresh token was missing`
        )

        setAuthErrorMessage(
          "Sign in failed as the magic link URL appears to be invalid"
        )

        return
      }

      await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      })

      analytics().logLogin({ method: "email" })
    },
    []
  )

  useEffect(() => {
    void loadInitialSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      const partialSession = {
        access_token: newSession?.access_token,
        refresh_token: newSession?.refresh_token,
      }

      setSession(newSession)
      void SecureStore.setItemAsync(
        KEYCHAIN_KEY,
        JSON.stringify(partialSession),
        { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }
      )

      analytics().setUserId(newSession?.user.id ?? null)
      navigate(newSession ? "Wallet" : "Login")
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [loadInitialSession])

  const ctx = useMemo(
    (): ISessionContext => ({
      session,
      refreshSession,
      endSession,
      user: session?.user,
      authErrorMessage,
      setAuthErrorMessage,
      handleAuthCallback,
      isInitialSessionLoading,
    }),
    [
      session,
      refreshSession,
      endSession,
      authErrorMessage,
      handleAuthCallback,
      isInitialSessionLoading,
    ]
  )

  return (
    <SessionContext.Provider value={ctx}>{children}</SessionContext.Provider>
  )
}

export const useSession = () => {
  const context = useContext(SessionContext)

  if (!context) {
    throw new Error("useSession must be used within SessionContext")
  }

  return context
}
