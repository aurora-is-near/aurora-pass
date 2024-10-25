import { useCallback, useLayoutEffect, useMemo, useState } from "react"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { ScrollView, Text, View } from "react-native"
import { buildApprovedNamespaces, getSdkError } from "@walletconnect/utils"
import * as PreviousAppSwitcher from "../../modules/expo-previous-app-switcher"
import { ConnectionStackParamList } from "../types/navigation"
import { navigate } from "../utils/RootNavigation"
import useWalletConnect from "../hooks/useWalletConnect"
import useWallet from "../hooks/useWallet"
import Icon from "../components/Icon"
import {
  AURORA_CHAINS,
  AuroraChain,
  EIP155_SIGNING_METHODS,
} from "../utils/EIP155Data"
import useTheme from "../hooks/useTheme"
import { logger } from "../logger"
import { toError } from "../utils/errors"
import { useAnalytics } from "../hooks/useAnalytics"
import BridgeWarning from "../components/BridgeWarning"
import { getDappIcon } from "../utils/icons"
import { useAlertModal } from "../providers/AlertModalProvider"
import { usePairingProvider } from "../hooks/usePairingProvider"
import ModalScreen from "../components/ModalScreen"
import Container from "../components/Container"
import Button from "../components/Button"
import CheckCircleIconSm from "../icons/CheckCircleIconSm"
import XCircleIconSm from "../icons/XCircleIconSm"
import ExclamationCircleIconSm from "../icons/ExclamationCircleIconSm"
import useMixpanel from "../hooks/useMixpanel"

type Props = NativeStackScreenProps<ConnectionStackParamList, "Proposal">

const REJECT_TEXT = "Reject"
const APPROVE_TEXT = "Approve"

const Proposal = ({ route, navigation }: Props) => {
  const { colors } = useTheme()
  const { walletAddress } = useWallet()
  const { client, updatePairings, deletePairing } = useWalletConnect()
  const { proposal } = route.params
  const [swipeListenerReady, setSwipeListenerReady] = useState(false)
  const analytics = useAnalytics()
  const { showAlertModal } = useAlertModal()
  const { isPairingViaDeepLink, setIsPairingViaDeepLink } = usePairingProvider()
  const { trackEvent } = useMixpanel()

  const onApprove = useCallback(async () => {
    analytics.logEvent("button_click", { click_text: APPROVE_TEXT })

    const { id, pairingTopic } = proposal.params

    if (!proposal || !client || !walletAddress) {
      return
    }

    if (!pairingTopic) {
      throw new Error("Pairing topic is missing")
    }

    const approvedNamespaces = buildApprovedNamespaces({
      proposal: {
        ...proposal.params,
        pairingTopic,
      },
      supportedNamespaces: {
        eip155: {
          chains: AURORA_CHAINS,
          methods: Object.values(EIP155_SIGNING_METHODS),
          events: ["accountsChanged", "chainChanged"],
          accounts: AURORA_CHAINS.map((chain) => `${chain}:${walletAddress}`),
        },
      },
    })

    navigate("HomeTabs")

    try {
      await client.approveSession({
        id,
        namespaces: approvedNamespaces,
      })
      updatePairings()
      trackEvent("Connect to dApp", {
        name: proposal.params.proposer.metadata.name,
      })
    } catch (error) {
      showAlertModal({
        title: "Approval failed",
        message: toError(error).message,
      })
      logger.log(toError(error).message)
      deletePairing(pairingTopic)

      return
    }

    if (isPairingViaDeepLink) {
      setIsPairingViaDeepLink(false)
      await PreviousAppSwitcher.switchBack(
        "Pairing approved",
        `Please return to ${proposal.params.proposer.metadata.name} to continue.`
      )
    }
  }, [
    analytics,
    trackEvent,
    client,
    deletePairing,
    proposal,
    updatePairings,
    walletAddress,
    showAlertModal,
    isPairingViaDeepLink,
    setIsPairingViaDeepLink,
  ])

  const onReject = useCallback(async () => {
    analytics.logEvent("button_click", { click_text: REJECT_TEXT })

    if (!proposal || !client) {
      return
    }

    navigate("HomeTabs")

    try {
      const { id } = proposal

      await client.rejectSession({
        id,
        reason: getSdkError("USER_REJECTED_METHODS"),
      })
    } catch (error) {
      logger.log(toError(error).message)
    }
  }, [analytics, client, proposal])

  // Reject request when user swipe away.
  useLayoutEffect(() => {
    const unsubscribe = navigation.addListener("transitionEnd", () => {
      if (swipeListenerReady) {
        onReject()
      } else {
        setSwipeListenerReady(true)
      }
    })

    return unsubscribe
  }, [navigation, swipeListenerReady, onReject])

  const invalidNetwork = useMemo(() => {
    if (!proposal) {
      return true
    }
    const noRequirement =
      !proposal.params.requiredNamespaces?.eip155?.chains?.length
    const incompatibleRequirement =
      proposal.params.requiredNamespaces?.eip155?.chains?.some(
        (chain) => !AURORA_CHAINS.includes(chain as AuroraChain)
      )
    const noOptionalRequirementAvailable =
      !proposal.params.optionalNamespaces?.eip155?.chains?.some((chain) =>
        AURORA_CHAINS.includes(chain as AuroraChain)
      )
    return (
      incompatibleRequirement ||
      (noRequirement && noOptionalRequirementAvailable)
    )
  }, [proposal])

  if (!proposal) {
    return null
  }

  const {
    params: { proposer },
  } = proposal

  return (
    <ModalScreen className="!pt-10">
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerClassName="justify-between flex-grow"
      >
        <Container className="items-center pb-4">
          <Icon
            className="w-[72] h-[72] rounded-2xl border border-slate-200"
            url={getDappIcon(proposer.metadata)}
            iconSize={50}
          />
          <Text className="flex mt-3 text-2xl leading-7 tracking-tighter text-center font-sans-bold">
            <Text className="text-slate-900">{proposer.metadata.name}</Text>
            {"\n"}
            <Text className="text-slate-500">requests to connect</Text>
          </Text>
          <Text className="mt-1 font-sans text-sm text-center text-slate-500">
            {proposer.metadata.url}
          </Text>
          <View className="gap-y-2.5 mt-6 w-full">
            <View className="p-4 bg-slate-100 rounded-xl">
              <Text className="font-sans text-xs leading-4 text-slate-500">
                This app wants permission to:
              </Text>
              {[
                "View your wallet address",
                "Check your account balance and activity",
                "Suggest transactions to approve",
              ].map((text) => (
                <View
                  key={text}
                  className="flex-row items-center mt-2 gap-x-1.5"
                >
                  <CheckCircleIconSm
                    height={20}
                    width={20}
                    color={colors.green[600]}
                  />
                  <Text className="mt-0.5 text-sm leading-none text-slate-900 font-sans-medium">
                    {text}
                  </Text>
                </View>
              ))}
            </View>

            <View className="p-4 bg-slate-100 rounded-xl">
              <Text className="font-sans text-xs leading-4 text-slate-500">
                This app will not be able to:
              </Text>
              <View className="flex-row items-center mt-2 gap-x-1.5">
                <XCircleIconSm
                  height={20}
                  width={20}
                  color={colors.rose[600]}
                />
                <Text className="mt-0.5 text-sm leading-none text-slate-900 font-sans-medium">
                  Transfer assets without your consent
                </Text>
              </View>
            </View>

            {proposer.metadata?.name === "Rainbow Bridge" && <BridgeWarning />}
          </View>
        </Container>
      </ScrollView>

      <Container className="gap-3 p-4 bg-white border-t border-slate-200">
        {invalidNetwork && (
          <View className="flex-row items-center justify-center px-4 py-3 bg-rose-100 rounded-xl gap-x-2">
            <ExclamationCircleIconSm
              height={20}
              width={20}
              color={colors.rose[600]}
            />
            <Text className="text-sm text-center text-rose-900 font-sans-medium">
              Unsupported network requested.
            </Text>
          </View>
        )}
        <Button onPress={onApprove} disabled={invalidNetwork}>
          {APPROVE_TEXT}
        </Button>
        <Button type="outline" onPress={onReject}>
          {REJECT_TEXT}
        </Button>
      </Container>
    </ModalScreen>
  )
}

export default Proposal
