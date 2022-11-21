import SignClient from "@walletconnect/sign-client"
import { createContext, useContext } from "react"

type UseClientContextType = {
  client: SignClient | undefined
}

export const ClientContext = createContext({} as UseClientContextType)

export const useClient = () => {
  const context = useContext(ClientContext)
  if (!context) {
    throw new Error("useClient must be used within ClientContext")
  }
  return context
}
