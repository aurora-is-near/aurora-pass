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
import { useQueryClient } from "react-query"
import analytics from "@react-native-firebase/analytics"
import { supabase } from "../supabase"
import { deleteNonces } from "../utils/localNonces"
import { logger } from "../logger"
import { navigate } from "../utils/RootNavigation"

interface ISessionContext {
  session: Session | null
  user?: User | null | undefined
  authErrorMessage?: string
  setAuthErrorMessage: Dispatch<SetStateAction<string | undefined>>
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

export const SessionContext = React.createContext<ISessionContext>({
  session: null,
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
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession)

      // Set the user ID for analytics and logging.
      await Promise.all([
        analytics().setUserId(newSession?.user.id ?? null),
        logger.setUserId(newSession?.user.id ?? ""),
      ])

      navigate(newSession ? "Wallet" : "Login")
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const ctx = useMemo(
    (): ISessionContext => ({
      session,
      refreshSession,
      endSession,
      user: session?.user,
      authErrorMessage,
      setAuthErrorMessage,
      handleAuthCallback,
    }),
    [session, refreshSession, endSession, authErrorMessage, handleAuthCallback]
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
