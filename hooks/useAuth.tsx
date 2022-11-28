import { createContext, ReactNode, useContext, useState } from "react"

type UseAuthContextType = {
  authenticated: boolean
  setAuthenticated: (arg0: boolean) => void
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
  const [authenticated, setAuthenticated] = useState(false)

  return (
    <UseAuthContext.Provider value={{ authenticated, setAuthenticated }}>
      {children}
    </UseAuthContext.Provider>
  )
}
