import { useContext } from "react"
import { IapContext } from "../providers/IapProvider"

export const useIap = () => {
  const context = useContext(IapContext)

  if (!context) {
    throw new Error("useIap must be used within IapContext")
  }

  return context
}
