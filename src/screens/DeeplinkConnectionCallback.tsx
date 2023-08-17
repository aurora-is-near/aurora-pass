import {
  NavigationProp,
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native"
import { useCallback } from "react"
import { RootStackParamList } from "../components/Screens"
import { useSession } from "../providers/SessionProvider"
import { logger } from "../logger"
import { useEffectWithNavigation } from "../hooks/useEffectWithNavigation"
import useWallet from "../hooks/useWallet"
import { FullScreenSpinner } from "../components/FullScreenSpinner"
import { useUserProfile } from "../hooks/useUserProfile"

type DeeplinkConnectionRouteProp = RouteProp<
  RootStackParamList,
  "DeeplinkConnection"
>

const DeeplinkConnection = () => {
  const { params } = useRoute<DeeplinkConnectionRouteProp>()
  const { session } = useSession()
  const { hasValidWallet } = useWallet()
  const { isLoadingUserProfile } = useUserProfile()
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()

  const callback = useCallback(async () => {
    logger.debug(`Handling deep link app ID: ${params.appId}`)

    // Login if necessary
    if (!session) {
      navigation.navigate("Login")

      return
    }

    // Wait until the user's profile is loaded
    if (isLoadingUserProfile) {
      return
    }

    // Ensure a wallet has been created
    if (!(await hasValidWallet())) {
      navigation.navigate("CreateWallet")

      return
    }

    // Navigate to the wallet screen, where we will in turn show a modal for
    // the connection request.
    navigation.navigate("Wallet", { deepLinkConnectionAppId: params.appId })
  }, [hasValidWallet, isLoadingUserProfile, navigation, params.appId, session])

  useFocusEffect(() => {
    void callback()
  })

  return <FullScreenSpinner />
}

export default DeeplinkConnection
