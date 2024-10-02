import { RouteProp, useFocusEffect, useRoute } from "@react-navigation/native"
import { useCallback } from "react"
import { useSession } from "../providers/SessionProvider"
import { RootStackParamList } from "../types/navigation"
import { logger } from "../logger"
import { navigationRef } from "../utils/RootNavigation"
import { toError } from "../utils/errors"
import { AuthError } from "../errors"
import { useInitialStackName } from "../hooks/useInitialStackName"

type RoutingFallbackRouteProp = RouteProp<RootStackParamList, "AuthCallback">

export const AuthCallback = () => {
  const { path: href } = useRoute<RoutingFallbackRouteProp>()
  const { handleAuthCallback } = useSession()
  const { initialStackName, isLoading: isLoadingInitialStackName } =
    useInitialStackName()

  useFocusEffect(
    useCallback(() => {
      if (isLoadingInitialStackName) {
        return
      }

      // If the user is already logged in continue to the stack they should be
      // taken for (i.e. HomeTabs or WalletCreation).
      if (initialStackName !== "Onboarding") {
        logger.debug(
          `User is already logged in, going to the ${initialStackName} stack`
        )

        // The `setImmediate` is necessary to avoid an issue with the navigation
        // ref not being ready, even though we have already navigated at this
        // point.
        setImmediate(() => {
          navigationRef.reset({
            index: 0,
            routes: [{ name: initialStackName }],
          })
        })

        return
      }

      if (!href) {
        logger.error("No path was associated with the auth callback route")

        return
      }

      ;(async () => {
        try {
          await handleAuthCallback(new URLSearchParams(href.split("?")[1]))
        } catch (error) {
          const authErrorMessage = toError(error).message
          const log = error instanceof AuthError ? logger.debug : logger.error

          // If the error is an AuthError it is probably an expected case
          // (e.g. a user clicking an expired login link) so we log those at the
          // debug level, otherwise we log at the error level.
          log(authErrorMessage)

          navigationRef.reset({
            index: 0,
            routes: [
              {
                name: "Onboarding",
                params: {
                  screen: "Login",
                  params: {
                    authErrorMessage: toError(error).message,
                  },
                },
              },
            ],
          })
        }
      })()
    }, [handleAuthCallback, href, initialStackName, isLoadingInitialStackName])
  )

  return null
}
