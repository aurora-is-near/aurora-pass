import { Image, Linking, Pressable, Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useFocusEffect } from "@react-navigation/native"
import { useCallback, useState } from "react"
import { LinearGradient } from "expo-linear-gradient"
import { cssInterop } from "nativewind"
import { DismissibleBanner } from "./DismissableBanner"

// If the promo changes we can change this key to show it to new users again
const STORAGE_KEY = "turboPromoBannerDismissed"

cssInterop(LinearGradient, {
  className: {
    target: "style",
  },
})

const PromoBanner = () => {
  const [show, setShow] = useState(false)

  const onClose = useCallback(async () => {
    await AsyncStorage.setItem(STORAGE_KEY, Date.now().toString())
  }, [])

  useFocusEffect(
    useCallback(() => {
      const fetchStatus = async () => {
        const backupDismissed = await AsyncStorage.getItem(STORAGE_KEY)

        setShow(!backupDismissed)
      }

      fetchStatus()
    }, [])
  )

  const onPress = useCallback(() => {
    Linking.openURL("https://turboswap.org/")
  }, [])

  if (!show) {
    return null
  }

  return (
    <Pressable onPress={onPress}>
      <DismissibleBanner
        title="Turbo Swap available now"
        onClose={onClose}
        label="NEW IN ECOSYSTEM"
        linearGradient={{
          colors: ["#FFF1C4", "#FDE28E"],
        }}
      >
        <Text className="mt-1 font-sans text-sm leading-5 text-slate-500 max-w-60">
          Swap assets cross-chain between Turbo Chain and Aurora, Bitcoin,
          Ethereum, NEAR, Solana and more.
        </Text>
        <View className="absolute right-0 bottom-0 h-28 w-36">
          <Image
            source={require("../images/turbo-promo.png")}
            style={{
              height: "100%",
              width: "100%",
              resizeMode: "cover",
            }}
          />
        </View>
      </DismissibleBanner>
    </Pressable>
  )
}

export default PromoBanner
