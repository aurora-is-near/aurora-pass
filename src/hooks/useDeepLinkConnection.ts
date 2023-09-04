import { useContext } from "react"
import { DeepLinkConnectionContext } from "../providers/DeepLinkConnectionProvider"

export const useDeepLinkConnection = () => {
  const context = useContext(DeepLinkConnectionContext)

  if (!context) {
    throw new Error(
      "useDeepLinkConnection must be used within DeepLinkConnectionContext"
    )
  }

  return context
}
