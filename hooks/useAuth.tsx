import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react"
import { AuthSession } from "@supabase/supabase-js"
import { AuthChangeEvent, Session, User } from "@supabase/gotrue-js"
import * as LocalAuthentication from "expo-local-authentication"
import * as Linking from "expo-linking"
import supabase from "../utils/supabase"

type UseAuthContextType = {
  user: User | null | false
  unlocked: boolean
  signOut: () => Promise<void>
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
  const [user, setUser] = useState<User | null | false>(null) // null = loading, false = not logged in
  const [unlocked, setUnlocked] = useState(false)
  const url = Linking.useURL()

  useEffect(() => {
    ;(async () => {
      if (!user) return
      const { success } = await LocalAuthentication.authenticateAsync()
      if (success) setUnlocked(true)
    })()
  }, [user])

  useEffect(() => {
    ;(async () => {
      if (!url) return

      const parsedUrl = Linking.parse(url.replace("#", "?"))
      const refreshToken = parsedUrl.queryParams?.refresh_token

      if (!refreshToken || typeof refreshToken !== "string") return

      if (refreshToken) {
        return supabase.auth.signIn({
          refreshToken,
        })
      }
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
        async (_event: AuthChangeEvent, session: AuthSession) =>
          handleUserUpdate(session)
      )

      return () => authListener?.unsubscribe()
    })()
  }, [])

  const signOut = async () => await supabase.auth.signOut()

  return (
    <UseAuthContext.Provider value={{ user, unlocked, signOut }}>
      {children}
    </UseAuthContext.Provider>
  )
}
