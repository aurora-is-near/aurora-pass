import { useContext } from "react"
import { MixpanelContext } from "../providers/MixpanelProvider"

const useMixpanel = () => {
  const context = useContext(MixpanelContext)

  if (!context) {
    throw new Error("useMixpanel must be used within MixpanelContext")
  }

  return context
}

export default useMixpanel
