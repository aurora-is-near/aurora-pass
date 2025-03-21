import { useContext } from "react"
import { AlertModalContext } from "../providers/AlertModalProvider"

export const useAlertModal = () => {
  const context = useContext(AlertModalContext)

  if (!context) {
    throw new Error("useAlertModal must be used within AlertModalContext")
  }

  return context
}
