import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react"
import { ApiError, Session, User } from "@supabase/gotrue-js"
import * as Linking from "expo-linking"
import supabase from "../utils/supabase"
import { getRefreshTokenFromUrl } from "../utils/helpers"
import { deleteNonces } from "../utils/localNonces"

type UseAuthContextType = {
  user: User | null | false
  signIn: (refreshToken: string) => Promise<void>
  signOut: () => Promise<{ error: ApiError | null }>
}

export const UseAuthContext = createContext({} as UseAuthContextType)

export const useAuth = () => {
  const context = useContext(UseAuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthContext")
  }
  return context
}

export const UseAuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UseAuthContextType["user"]>(null) // null = loading, false = not logged in
  const url = Linking.useURL()

  const signIn = async (refreshToken: string) => {
    await supabase.auth.signIn({
      refreshToken,
    })
  }

  useEffect(() => {
    ;(async () => {
      if (!url) return

      const refreshToken = getRefreshTokenFromUrl(url)
      if (!refreshToken) return

      await signIn(refreshToken)
    })()
  }, [url])

  const handleUserUpdate = (session: Session | null) => {
    if (session?.user) {
      setUser(session.user)
    } else {
      setUser(false)
    }
  }

  useEffect(() => {
    ;(async () => {
      const session = supabase.auth.session()
      handleUserUpdate(session)

      const { data: authListener } = supabase.auth.onAuthStateChange(
        (_event, session) => handleUserUpdate(session)
      )

      return () => authListener?.unsubscribe()
    })()
  }, [])

  const signOut = async () => {
    await deleteNonces() // Reset local nonces.
    return await supabase.auth.signOut()
  }

  return (
    <UseAuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </UseAuthContext.Provider>
  )
}
