import { useCallback, useRef } from "react"
import * as LocalAuthentication from "expo-local-authentication"
import { differenceInSeconds } from "date-fns"
import { UnauthenticatedDeviceError, UnsecuredDeviceError } from "../errors"

type AuthenticateOptions = LocalAuthentication.LocalAuthenticationOptions & {
  alwaysAuthenticate?: boolean
}

export const useLocalAuthentication = () => {
  const lastAuthenticatedResult =
    useRef<LocalAuthentication.LocalAuthenticationResult>()

  const lastAuthenticatedResultTime = useRef<number>()

  const resetLastAuthenticatedTime = useCallback(() => {
    lastAuthenticatedResultTime.current = new Date().getTime()
  }, [])

  const authenticate = useCallback(
    async ({
      alwaysAuthenticate,
      ...localAuthOptions
    }: AuthenticateOptions = {}): Promise<void> => {
      if (
        !alwaysAuthenticate &&
        lastAuthenticatedResult.current &&
        lastAuthenticatedResultTime.current &&
        differenceInSeconds(
          new Date(),
          new Date(lastAuthenticatedResultTime.current)
        ) < 60
      ) {
        return
      }

      const securityLevel = await LocalAuthentication.getEnrolledLevelAsync()

      if (securityLevel === LocalAuthentication.SecurityLevel.NONE) {
        throw new UnsecuredDeviceError("Unsecured device")
      }

      const result = await LocalAuthentication.authenticateAsync(
        localAuthOptions
      )

      // Store the result if successful to avoid requesting authentication
      // multiple times within a minute, which can be annoying if we're going
      // through the login flow, for example.
      if (result.success) {
        lastAuthenticatedResult.current = result
        resetLastAuthenticatedTime()

        return
      }

      throw new UnauthenticatedDeviceError("Local authentication required")
    },
    [resetLastAuthenticatedTime]
  )

  return { authenticate }
}
