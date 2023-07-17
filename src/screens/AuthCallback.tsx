import { RouteProp, useRoute } from "@react-navigation/native"
import { useEffect } from "react"
import { useSession } from "../providers/SessionProvider"
import { RootStackParamList } from "../components/Screens"
import { logger } from "../logger"

type RoutingFallbackRouteProp = RouteProp<RootStackParamList, "AuthCallback">

export const AuthCallback = () => {
  const { path: href } = useRoute<RoutingFallbackRouteProp>()
  const { handleAuthCallback } = useSession()

  useEffect(() => {
    if (!href) {
      logger.error("No path was associated with the auth callback route")

      return
    }

    void handleAuthCallback(new URLSearchParams(href.split("?")[1]))
  }, [handleAuthCallback, href])

  return null
}
