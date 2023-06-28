import { useCallback, useRef } from "react"
import * as LocalAuthentication from "expo-local-authentication"
import { differenceInSeconds } from "date-fns"

export const useLocalAuthentication = () => {
  const lastAuthenticatedResult =
    useRef<LocalAuthentication.LocalAuthenticationResult>()

  const lastAuthenticatedResultTime = useRef<number>()

  const resetLastAuthenticatedTime = useCallback(() => {
    lastAuthenticatedResultTime.current = new Date().getTime()
  }, [])

  const authenticate = useCallback(
    async (
      options?: LocalAuthentication.LocalAuthenticationOptions
    ): Promise<LocalAuthentication.LocalAuthenticationResult> => {
      if (
        lastAuthenticatedResult.current &&
        lastAuthenticatedResultTime.current &&
        differenceInSeconds(
          new Date(),
          new Date(lastAuthenticatedResultTime.current)
        ) < 60
      ) {
        return lastAuthenticatedResult.current
      }

      const result = await LocalAuthentication.authenticateAsync(options)

      // Store the result if successful to avoid requesting authentication
      // multiple times within a minute, which can be annoying if we're going
      // through the login flow, for example.
      if (result.success) {
        lastAuthenticatedResult.current = result
        resetLastAuthenticatedTime()
      }

      return result
    },
    [resetLastAuthenticatedTime]
  )

  return { authenticate }
}
