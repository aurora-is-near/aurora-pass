import { useCallback, useRef } from "react"
import * as LocalAuthentication from "expo-local-authentication"
import { differenceInSeconds } from "date-fns"
import { UnauthenticatedDeviceError, UnsecuredDeviceError } from "../errors"
import { LocalAuthContext } from "../providers/LocalAuthProvider"
import { useRequiredContext } from "./useRequiredContext"

type AuthenticateOptions = LocalAuthentication.LocalAuthenticationOptions & {
  alwaysAuthenticate?: boolean
}

// This is the number of seconds we'll wait before requesting local
// authentication again.
const AUTHENTICATION_BUFFER = 60

export const useLocalAuthentication = () => {
  const lastAuthenticatedResult = useRef<
    LocalAuthentication.LocalAuthenticationResult | undefined
  >(undefined)

  const lastAuthenticatedResultTime = useRef<number | undefined>(undefined)
  const { isLocalAuthDisabled } = useRequiredContext(LocalAuthContext)

  const resetLastAuthenticatedTime = useCallback(() => {
    lastAuthenticatedResultTime.current = new Date().getTime()
  }, [])

  const authenticate = useCallback(
    async ({
      alwaysAuthenticate,
      ...localAuthOptions
    }: AuthenticateOptions = {}): Promise<void> => {
      const isWithinBuffer =
        lastAuthenticatedResult.current &&
        lastAuthenticatedResultTime.current &&
        differenceInSeconds(
          new Date(),
          new Date(lastAuthenticatedResultTime.current)
        ) < AUTHENTICATION_BUFFER

      if (!alwaysAuthenticate && (isWithinBuffer || isLocalAuthDisabled)) {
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
    [resetLastAuthenticatedTime, isLocalAuthDisabled]
  )

  return { authenticate }
}
