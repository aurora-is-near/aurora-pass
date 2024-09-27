import type { Session, User } from "@supabase/supabase-js"
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { useQueryClient } from "react-query"
import analytics from "@react-native-firebase/analytics"
import { supabase } from "../supabase"
import { deleteNonces } from "../utils/localNonces"
import { logger } from "../logger"
import { navigationRef } from "../utils/RootNavigation"

export interface ISessionContext {
  session: Session | null | undefined
  user?: User | null | undefined
  refreshSession: () => Promise<Session | null>
  endSession: () => Promise<void>
  handleAuthCallback: (url: URLSearchParams) => void
}

type SessionProviderProps = {
  children: React.ReactNode
}

export const safeParseJSON = (value: string) => {
  try {
    return JSON.parse(value)
  } catch (err) {
    return
  }
}

export const SessionContext = React.createContext<ISessionContext | undefined>(
  undefined
)

export const SessionProvider: React.FC<SessionProviderProps> = ({
  children,
}) => {
  const [session, setSession] = useState<Session | null>(null)
  const queryClient = useQueryClient()

  /**
   * Navigate back to the login screen if there was an authentication error.
   */
  const handleAuthError = useCallback((message: string) => {
    navigationRef.reset({
      index: 0,
      routes: [
        {
          name: "Onboarding",
          params: {
            screen: "Login",
            params: {
              authErrorMessage: message,
            },
          },
        },
      ],
    })
  }, [])

  const refreshSession = useCallback(async () => {
    if (!session) {
      return null
    }

    const {
      data: { session: newSession },
    } = await supabase.auth.setSession(session)

    return newSession
  }, [session])

  const endSession = useCallback(async () => {
    await supabase.auth.signOut()
    queryClient.clear() // Clear the React Query cache
    await deleteNonces() // Reset local nonces.
  }, [queryClient])

  const handleAuthCallback = useCallback(
    async (searchParams: URLSearchParams) => {
      const accessToken = searchParams.get("access_token")
      const refreshToken = searchParams.get("refresh_token")
      const authType = searchParams.get("type")
      const error = searchParams.get("error")
      const errorDescription = searchParams.get("error_description")
      const tokenType = searchParams.get("token_type")

      if (error) {
        handleAuthError(errorDescription ?? "Sign in failed")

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

        handleAuthError(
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
    [handleAuthError]
  )

  const updateSession = useCallback(async (newSession: Session | null) => {
    setSession(newSession)

    // Set the user ID for analytics and logging.
    await Promise.all([
      analytics().setUserId(newSession?.user.id ?? null),
      logger.setUserId(newSession?.user.id ?? ""),
    ])
  }, [])

  const bootstrap = useCallback(async () => {
    let currentSession: Session | null = null

    try {
      ;({
        data: { session: currentSession },
      } = await supabase.auth.getSession())
    } catch (error) {
      logger.error(error)
    }

    updateSession(currentSession)
  }, [updateSession])

  // Bootstrap the session on mount and setup a listener for auth state changes.
  useEffect(() => {
    bootstrap()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      updateSession(newSession)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [bootstrap, updateSession])

  const ctx = useMemo(
    (): ISessionContext => ({
      session,
      refreshSession,
      endSession,
      user: session?.user,
      handleAuthCallback,
    }),
    [session, refreshSession, endSession, handleAuthCallback]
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
