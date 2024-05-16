import { ReactNode, useState } from "react"
import { View } from "react-native"
import { useAppVisibilityListener } from "../hooks/useAppVisibilityListener"

type SecureScreenProps = {
  children: ReactNode
}

export const SecureScreen = ({ children }: SecureScreenProps) => {
  const [showSecureScreen, setShowSecureScreen] = useState(false)

  useAppVisibilityListener((isVisible) => {
    setShowSecureScreen(!isVisible)
  })

  if (showSecureScreen) {
    return (
      <View className="bg-white flex-1 h-full w-full inset-0 absolute z-10" />
    )
  }

  return <>{children}</>
}
