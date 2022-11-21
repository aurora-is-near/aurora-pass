import { createContext, useContext } from "react"

type UseAuthContextType = {
  authenticated: boolean
  setAuthenticated: (arg0: boolean) => void
}

export const AuthContext = createContext({} as UseAuthContextType)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthContext")
  }
  return context
}
