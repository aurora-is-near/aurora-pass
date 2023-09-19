import { useContext } from "react"
import { PairingProviderContext } from "../providers/PairingProvider"

export const usePairingProvider = () => {
  const context = useContext(PairingProviderContext)

  if (!context) {
    throw new Error(
      "usePairingProvider must be used within PairingProviderContext"
    )
  }

  return context
}
