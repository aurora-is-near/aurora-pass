import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import { formatJsonRpcError } from "@json-rpc-tools/utils"
import { SafeAreaView } from "react-native-safe-area-context"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { ScrollView, StyleSheet, Text, View } from "react-native"
import { PreviousAppSwitcher } from "@sleiv/react-native-previous-app-switcher"
import { RootStackParamList } from "../components/Screens"
import { navigate } from "../utils/RootNavigation"
import {
  getSignParamsMessage,
  getSignTypedDataParamsData,
} from "../utils/helpers"
import {
  approveEIP155Request,
  rejectEIP155Request,
} from "../utils/EIP155RequestHelperUtil"
import useWalletConnect from "../hooks/useWalletConnect"
import Button from "../components/Button"
import Icon from "../components/Icon"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ErrorIcon from "../icons/ErrorIcon"
import useWallet from "../hooks/useWallet"
import { EIP155_SIGNING_METHODS } from "../utils/EIP155Data"
import Failure from "../components/Failure"
import { logger } from "../logger"
import { useAnalytics } from "../hooks/useAnalytics"
import { FullScreenSpinner } from "../components/FullScreenSpinner"
import { getDappIcon } from "../utils/icons"
import { UnauthenticatedDeviceError, UnsecuredDeviceError } from "../errors"
import {
  showUnauthenticatedDeviceAlert,
  showUnsecuredDeviceAlert,
} from "../utils/alerts"
import { usePairingProvider } from "../hooks/usePairingProvider"

type Props = NativeStackScreenProps<RootStackParamList, "SignModal">

const REJECT_TEXT = "Reject"
const APPROVE_TEXT = "Approve"

const SignModal = ({ route, navigation }: Props) => {
  const [signing, setSigning] = useState(false)
  const [swipeListenerReady, setSwipeListenerReady] = useState(false)
  const [error, setError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [message, setMessage] = useState<string>()
  const { walletAddress, getSignerWallet } = useWallet()
  const { client } = useWalletConnect()
  const analytics = useAnalytics()
  const { isPairingViaDeepLink, setIsPairingViaDeepLink } = usePairingProvider()
  const { requestEvent, requestSession } = route.params

  const resetRequest = useCallback(() => {
    setSigning(false)
    setMessage(undefined)
    setErrorMessage("")
    setError(false)
  }, [])

  // Get required request data
  const { topic, params } = requestEvent
  const { request } = params

  // Reject request when user swipe away.
  useLayoutEffect(() => {
    const unsubscribe = navigation.addListener("transitionEnd", () => {
      if (swipeListenerReady) {
        const rejectResponse = rejectEIP155Request(requestEvent)

        client?.respondSessionRequest({
          topic,
          response: rejectResponse,
        })
      } else {
        setSwipeListenerReady(true)
      }
    })

    return unsubscribe
  }, [navigation, swipeListenerReady, client, requestEvent, topic])

  useEffect(() => {
    try {
      resetRequest()
      const requestWallet =
        request.method === EIP155_SIGNING_METHODS.PERSONAL_SIGN
          ? request.params[1]
          : request.params[0]

      if (requestWallet.toLowerCase() !== walletAddress?.toLowerCase()) {
        throw new Error("Invalid request: wrong wallet address.")
      }

      // Get message, convert it to UTF8 string if it is valid hex
      const message = request.method.includes("eth_signTypedData")
        ? JSON.stringify(getSignTypedDataParamsData(request.params), null, 2)
        : getSignParamsMessage(request.params)

      setMessage(message)
    } catch (error: any) {
      setError(true)
      const errorDetails = error.body ?? error.message ?? error.toString()

      setErrorMessage(errorDetails)
      client?.respondSessionRequest({
        topic,
        response: formatJsonRpcError(requestEvent.id, errorDetails),
      })
    }
  }, [client, request, requestEvent.id, resetRequest, topic, walletAddress])

  // Handle approve action (logic varies based on request method)
  const onApprove = useCallback(async () => {
    analytics.logEvent("button_click", { click_text: APPROVE_TEXT })

    if (!requestEvent) {
      return
    }

    if (!walletAddress) {
      return
    }

    let wallet

    try {
      wallet = await getSignerWallet({
        address: walletAddress,
      })
    } catch (error) {
      if (error instanceof UnsecuredDeviceError) {
        setErrorMessage("Unsecured device, please try again.")
        showUnsecuredDeviceAlert()

        return
      }

      if (error instanceof UnauthenticatedDeviceError) {
        setErrorMessage("Unauthenticated device, please try again.")
        showUnauthenticatedDeviceAlert()

        return
      }

      throw error
    }

    if (!wallet) {
      throw new Error(`No wallet found with address ${walletAddress}`)
    }

    let response

    try {
      setSigning(true)
      const result = await approveEIP155Request(requestEvent, {
        wallet,
      })

      response = result.response
    } catch (error) {
      logger.error(error)
      response = rejectEIP155Request(requestEvent)
    }

    setSigning(false)
    navigate("HomeTabs")

    await client?.respondSessionRequest({
      topic,
      response,
    })

    if (isPairingViaDeepLink) {
      setIsPairingViaDeepLink(false)
      PreviousAppSwitcher.switchBack()
    }
  }, [
    analytics,
    client,
    getSignerWallet,
    requestEvent,
    topic,
    walletAddress,
    isPairingViaDeepLink,
    setIsPairingViaDeepLink,
  ])

  // Handle reject action
  async function onReject() {
    analytics.logEvent("button_click", { click_text: REJECT_TEXT })

    if (!requestEvent) {
      return
    }

    navigate("HomeTabs")
    const response = rejectEIP155Request(requestEvent)

    await client?.respondSessionRequest({
      topic,
      response,
    })
  }

  // Ensure request and wallet are defined
  if (!requestEvent || !requestSession) {
    return (
      <View style={styles.container}>
        <View />
        <View style={{ alignItems: "center" }}>
          <View style={styles.errorIconContainer}>
            <ErrorIcon
              color={COLORS.gray[900]}
              style={{
                height: 52,
                width: 52,
              }}
            />
          </View>
          <Text style={styles.heading}>Missing request data</Text>
        </View>
        <Button onPress={() => navigate("HomeTabs")}>Back to wallet</Button>
      </View>
    )
  }

  if (!message && !error) {
    return <FullScreenSpinner />
  }

  if (error) {
    return (
      <Failure
        heading={errorMessage}
        onContinue={() => navigate("HomeTabs")}
        onContinueText="Go back to wallet"
      />
    )
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: COLORS.gray[100],
      }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: SIZES.xl,
        }}
        alwaysBounceVertical
      >
        <View style={styles.container}>
          <View style={{ width: "100%", alignItems: "center" }}>
            <Icon
              style={styles.icon}
              url={getDappIcon(requestSession.peer.metadata)}
              iconSize={45}
            />
            <Text style={styles.heading}>
              {requestSession.peer.metadata.name}
            </Text>
            <Text style={styles.paragraph}>
              {requestSession.peer.metadata.url}
            </Text>

            <View style={styles.infoContainer}>
              <Text style={{ ...FONTS.md, fontWeight: FONTWEIGHTS.medium }}>
                Sign message
              </Text>

              <Text style={styles.keyText}>Message</Text>
              <Text style={styles.valueText}>{message}</Text>
              <Text style={styles.keyText}>Method</Text>
              <Text style={styles.valueText}>{request.method}</Text>
            </View>
          </View>

          <View style={{ width: "100%", marginTop: SIZES["2xl"] }}>
            <Button onPress={onApprove}>{APPROVE_TEXT}</Button>
            <Button
              style={{ marginTop: SIZES.md }}
              onPress={onReject}
              disabled={signing}
              type="transparent"
            >
              {REJECT_TEXT}
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default SignModal

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["4xl"],
  },
  errorIconContainer: {
    alignItems: "center",
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES["2xl"],
    height: 110,
    justifyContent: "center",
    width: 110,
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.xl,
    textAlign: "center",
  },
  icon: {
    borderRadius: SIZES["2xl"],
    height: 96,
    width: 96,
  },
  infoContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    marginTop: SIZES["2xl"],
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    width: "100%",
  },
  keyText: {
    ...FONTS.sm,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.medium,
    marginTop: 15,
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    marginTop: SIZES.md,
    textAlign: "center",
  },
  valueText: { ...FONTS.md, marginTop: 3 },
})
