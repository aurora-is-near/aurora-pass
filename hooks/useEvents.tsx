import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import { SignClientTypes } from "@walletconnect/types"
import useClient from "./useClient"

type UseEventsContextType = {
  proposal: SignClientTypes.EventArguments["session_proposal"] | undefined
  resetProposal: () => void
}

const UseEventsContext = createContext({} as UseEventsContextType)

const useEvents = () => {
  const context = useContext(UseEventsContext)
  if (!context) {
    throw new Error("useEvents must be used within UseEventsContext")
  }
  return context
}

export const UseEventsProvider = ({ children }: { children: ReactNode }) => {
  const { client } = useClient()
  const [proposal, setProposal] =
    useState<SignClientTypes.EventArguments["session_proposal"]>()

  const onSessionProposal = (
    proposal: SignClientTypes.EventArguments["session_proposal"]
  ) => setProposal(proposal)

  const onSessionRequest = () => {
    console.log("new request")
  }

  const resetProposal = () => setProposal(undefined)

  useEffect(() => {
    if (!client) return

    client.on("session_proposal", onSessionProposal)
    client.on("session_request", onSessionRequest)
  }, [client])

  return (
    <UseEventsContext.Provider value={{ proposal, resetProposal }}>
      {children}
    </UseEventsContext.Provider>
  )
}

export default useEvents
