import AsyncStorage from "@react-native-async-storage/async-storage"
import { useEffect, useState } from "react"
import { SHOW_TESTNET_ASSETS } from "../utils/constants"

const useTestnetVisibility = () => {
  const [testnetAssetsVisible, setTestnetAssetsVisible] = useState<
    boolean | undefined
  >(true)

  useEffect(() => {
    ;(async () => {
      const storedValue = await AsyncStorage.getItem(SHOW_TESTNET_ASSETS)
      setTestnetAssetsVisible(storedValue === "true")
    })()
  }, [])

  const setTestnetVisibility = async (newValue: boolean) => {
    await AsyncStorage.setItem(SHOW_TESTNET_ASSETS, newValue.toString())
    setTestnetAssetsVisible(newValue)
  }

  return {
    testnetAssetsVisible,
    setTestnetVisibility,
  }
}

export default useTestnetVisibility
