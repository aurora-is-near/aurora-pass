import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import { formatJsonRpcError } from "@json-rpc-tools/utils"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { ScrollView, Text, View } from "react-native"
import * as PreviousAppSwitcher from "../../modules/expo-previous-app-switcher"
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
import Icon from "../components/Icon"
import useWallet from "../hooks/useWallet"
import { EIP155_SIGNING_METHODS } from "../utils/EIP155Data"
import ErrorScreen from "../components/ErrorScreen"
import { logger } from "../logger"
import { useAnalytics } from "../hooks/useAnalytics"
import { getDappIcon } from "../utils/icons"
import { UnauthenticatedDeviceError, UnsecuredDeviceError } from "../errors"
import {
  showUnauthenticatedDeviceAlert,
  showUnsecuredDeviceAlert,
} from "../utils/alerts"
import ModalScreen from "../components/ModalScreen"
import Container from "../components/Container"
import TransactionInfo from "../components/TransactionInfo"
import ButtonNew from "../components/ButtonNew"
import TransactionModalLoader from "./TransactionModalLoader"

type Props = NativeStackScreenProps<RootStackParamList, "SignModal">

const REJECT_TEXT = "Reject"
const APPROVE_TEXT = "Approve"

const SignModal = ({ route, navigation }: Props) => {
  const [signing, setSigning] = useState(false)
  const [swipeListenerReady, setSwipeListenerReady] = useState(false)
  const [error, setError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [message, setMessage] = useState<string>("")
  const { walletAddress, getSignerWallet } = useWallet()
  const { client } = useWalletConnect()
  const analytics = useAnalytics()
  const { requestEvent, requestSession } = route.params

  const resetRequest = useCallback(() => {
    setSigning(false)
    setMessage("")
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

    await PreviousAppSwitcher.switchBack(
      "Signing successful",
      `Please return to ${
        requestSession?.peer.metadata.name ?? "the app"
      } to continue.`
    )
  }, [
    analytics,
    client,
    getSignerWallet,
    requestEvent,
    topic,
    walletAddress,
    requestSession?.peer.metadata.name,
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
      <ErrorScreen
        heading="Missing request data"
        onContinue={() => navigate("HomeTabs")}
        onContinueText="Go back to wallet"
      />
    )
  }

  if (!message && !error) {
    return <TransactionModalLoader />
  }

  if (error) {
    return (
      <ErrorScreen
        heading={errorMessage}
        onContinue={() => navigate("HomeTabs")}
        onContinueText="Go back to wallet"
      />
    )
  }

  return (
    <ModalScreen className="!pt-10">
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerClassName="justify-between flex-grow"
      >
        <Container className="items-center pb-4">
          <Icon
            className="w-[72] h-[72] rounded-2xl border border-slate-200"
            url={getDappIcon(requestSession.peer.metadata)}
            iconSize={50}
          />
          <Text className="flex mt-3 text-2xl leading-7 tracking-tighter text-center font-sans-bold">
            <Text className="text-slate-900">Sign message</Text>
            {"\n"}
            <Text className="text-slate-500">
              {requestSession.peer.metadata.name}
            </Text>
          </Text>
          <Text className="mt-1 font-sans text-sm text-center text-slate-500">
            {requestSession.peer.metadata.url}
          </Text>

          <View className="gap-y-2.5 mt-6 w-full">
            <View className="p-4 bg-slate-100 rounded-xl gap-y-6">
              <TransactionInfo title="Message" direction="column">
                {message}
              </TransactionInfo>
              <TransactionInfo title="Method" direction="column">
                {request.method}
              </TransactionInfo>
            </View>
          </View>
        </Container>
      </ScrollView>

      <Container className="gap-3 p-4 bg-white border-t border-slate-200">
        <ButtonNew onPress={onApprove} disabled={signing}>
          {APPROVE_TEXT}
        </ButtonNew>
        <ButtonNew type="outline" onPress={onReject} disabled={signing}>
          {REJECT_TEXT}
        </ButtonNew>
      </Container>
    </ModalScreen>
  )
}

export default SignModal
