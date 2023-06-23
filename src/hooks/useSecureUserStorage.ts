import {
  deleteItemAsync,
  getItemAsync,
  SecureStoreOptions,
  setItemAsync,
  WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
  WHEN_UNLOCKED_THIS_DEVICE_ONLY,
} from "expo-secure-store"
import { useCallback } from "react"
import { useSession } from "../providers/SessionProvider"

export const useSecureUserStorage = () => {
  const { user } = useSession()

  const getUserKey = useCallback(
    (key: string) => {
      if (!user) {
        throw new Error(
          `No user session found, could not get key with prefix "${key}"`
        )
      }

      return `${key}-${user.id}`
    },
    [user]
  )

  const getItem = useCallback(
    async (key: string, options?: SecureStoreOptions) =>
      getItemAsync(getUserKey(key), options),
    [getUserKey]
  )

  const setItem = useCallback(
    (key: string, value: string, options?: SecureStoreOptions) =>
      setItemAsync(getUserKey(key), value, {
        ...options,
        keychainAccessible: WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        requireAuthentication: true,
      }),
    [getUserKey]
  )

  const deleteItem = useCallback(
    async (key: string, options?: SecureStoreOptions) =>
      deleteItemAsync(getUserKey(key), options),
    [getUserKey]
  )

  return {
    getItem,
    setItem,
    deleteItem,
  }
}
