import AsyncStorage from "@react-native-async-storage/async-storage"
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react"
import { LOCAL_AUTH_DISABLED } from "../utils/constants"

interface ILocalAuthContext {
  toggleLocalAuth: () => void
  isLocalAuthDisabled: boolean
}

type LocalAuthProviderProps = {
  children: React.ReactNode
}

export const LocalAuthContext = createContext<ILocalAuthContext | undefined>(
  undefined
)

export const LocalAuthProvider: React.FC<LocalAuthProviderProps> = ({
  children,
}) => {
  const [isLocalAuthDisabled, setIsLocalAuthDisabled] = useState(false)

  const isDisabled = useCallback(async () => {
    const isDisabled = await AsyncStorage.getItem(LOCAL_AUTH_DISABLED)

    return isDisabled === "true"
  }, [])

  const toggleLocalAuth = useCallback(async () => {
    if (await isDisabled()) {
      setIsLocalAuthDisabled(false)
      await AsyncStorage.removeItem(LOCAL_AUTH_DISABLED)

      return
    }

    setIsLocalAuthDisabled(true)
    await AsyncStorage.setItem(LOCAL_AUTH_DISABLED, "true")
  }, [isDisabled])

  useEffect(() => {
    const checkForLocalAuthDisabled = async () => {
      if (await isDisabled()) {
        setIsLocalAuthDisabled(true)
      }
    }

    void checkForLocalAuthDisabled()
  }, [isDisabled])

  const ctx = useMemo(
    (): ILocalAuthContext => ({
      toggleLocalAuth,
      isLocalAuthDisabled,
    }),
    [toggleLocalAuth, isLocalAuthDisabled]
  )

  return (
    <LocalAuthContext.Provider value={ctx}>
      {children}
    </LocalAuthContext.Provider>
  )
}
