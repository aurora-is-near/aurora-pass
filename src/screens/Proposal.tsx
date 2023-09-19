import { useCallback, useLayoutEffect, useState } from "react"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { SessionTypes } from "@walletconnect/types"
import { getSdkError } from "@walletconnect/utils"
import { PreviousAppSwitcher } from "@sleiv/react-native-previous-app-switcher"
import { ConnectionStackParamList } from "../components/Screens"
import { navigate } from "../utils/RootNavigation"
import useWalletConnect from "../hooks/useWalletConnect"
import useWallet from "../hooks/useWallet"
import Button from "../components/Button"
import Icon from "../components/Icon"
import {
  AURORA_CHAINS,
  AuroraChain,
  EIP155_SIGNING_METHODS,
} from "../utils/EIP155Data"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { logger } from "../logger"
import { toError } from "../utils/errors"
import { useAnalytics } from "../hooks/useAnalytics"
import CheckIcon from "../icons/CheckIcon"
import XIcon from "../icons/XIcon"
import BridgeWarning from "../components/BridgeWarning"
import { getDappIcon } from "../utils/icons"
import { useAlertModal } from "../providers/AlertModalProvider"
import { usePairingProvider } from "../hooks/usePairingProvider"

type Props = NativeStackScreenProps<ConnectionStackParamList, "Proposal">

const REJECT_TEXT = "Reject"
const APPROVE_TEXT = "Approve"

const Proposal = ({ route, navigation }: Props) => {
  const { walletAddress } = useWallet()
  const { client, updatePairings, deletePairing } = useWalletConnect()
  const { proposal } = route.params
  const [swipeListenerReady, setSwipeListenerReady] = useState(false)
  const analytics = useAnalytics()
  const { showAlertModal } = useAlertModal()
  const { isPairingViaDeepLink, setIsPairingViaDeepLink } = usePairingProvider()

  const onApprove = useCallback(async () => {
    analytics.logEvent("button_click", { click_text: APPROVE_TEXT })

    if (!proposal || !client || !walletAddress) {
      return
    }

    const {
      id,
      params: { relays, pairingTopic },
    } = proposal

    const namespaces: SessionTypes.Namespaces = {}
    const accounts = AURORA_CHAINS.map((chain) => `${chain}:${walletAddress}`)

    namespaces.eip155 = {
      accounts,
      methods: Object.values(EIP155_SIGNING_METHODS),
      events: ["accountsChanged", "chainChanged"],
    }

    navigate("Wallet")

    try {
      await client.approveSession({
        id,
        relayProtocol: relays[0].protocol,
        namespaces,
      })
      updatePairings()
    } catch (error) {
      showAlertModal("Approval failed", toError(error).message)
      logger.log(toError(error).message)
      deletePairing(pairingTopic!)

      return
    }

    if (isPairingViaDeepLink) {
      setIsPairingViaDeepLink(false)
      PreviousAppSwitcher.switchBack()
    }
  }, [
    analytics,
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

    navigate("Wallet")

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

  if (!proposal) {
    return null
  }

  const {
    params: { proposer },
  } = proposal

  const invalidNetwork = proposal.params.requiredNamespaces.eip155.chains?.some(
    (chain) => !AURORA_CHAINS.includes(chain as AuroraChain)
  )

  return (
    <SafeAreaView
      edges={["right", "bottom", "left"]}
      style={{
        flex: 1,
      }}
    >
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={styles.container}
      >
        <View style={{ width: "100%", alignItems: "center" }}>
          <Icon
            style={styles.icon}
            url={getDappIcon(proposer.metadata)}
            iconSize={45}
          />
          <Text style={styles.heading}>{proposer.metadata.name}</Text>
          <Text style={styles.paragraph}>{proposer.metadata.url}</Text>

          <View style={styles.infoBox}>
            <Text style={styles.infoBoxTitle}>
              This app wants permission to:
            </Text>
            {[
              "View your wallet address",
              "Check your account balance and activity",
              "Suggest transactions to approve",
            ].map((text) => (
              <View key={text} style={styles.infoBoxRow}>
                <View
                  style={[
                    styles.checkContainer,
                    { backgroundColor: COLORS.green[300] },
                  ]}
                >
                  <CheckIcon width={10} height={10} color={COLORS.green[500]} />
                </View>
                <Text style={styles.infoBoxRowText}>{text}</Text>
              </View>
            ))}
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoBoxTitle}>
              This app will not be able to:
            </Text>
            <View style={styles.infoBoxRow}>
              <View
                style={[
                  styles.checkContainer,
                  { backgroundColor: COLORS.red[300] },
                ]}
              >
                <XIcon width={10} height={10} color={COLORS.red[600]} />
              </View>
              <Text style={styles.infoBoxRowText}>
                Transfer assets without your consent
              </Text>
            </View>
          </View>
        </View>
        <View style={{ width: "100%", marginTop: SIZES.lg }}>
          {invalidNetwork ? (
            <Text style={styles.warningText}>
              Unsupported network requested.
            </Text>
          ) : (
            proposer.metadata?.name === "Rainbow Bridge" && <BridgeWarning />
          )}
          <Button onPress={onApprove} disabled={invalidNetwork}>
            {APPROVE_TEXT}
          </Button>
          <Button
            style={{ marginTop: SIZES.md }}
            onPress={onReject}
            type="transparent"
          >
            {REJECT_TEXT}
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default Proposal

const styles = StyleSheet.create({
  checkContainer: {
    alignItems: "center",
    borderRadius: SIZES.full,
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  container: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES["4xl"],
    paddingVertical: SIZES.xl,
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
  infoBox: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    marginTop: SIZES["2xl"],
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    width: "100%",
  },
  infoBoxRow: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: SIZES.lg,
  },
  infoBoxRowText: {
    marginLeft: SIZES.sm,
    ...FONTS.md,
  },
  infoBoxTitle: {
    color: COLORS.gray[700],
    fontWeight: FONTWEIGHTS.normal,
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    marginTop: SIZES.md,
    textAlign: "center",
  },
  warningText: {
    ...FONTS.md,
    color: COLORS.red[600],
    fontWeight: FONTWEIGHTS.medium,
    lineHeight: 25,
    marginBottom: SIZES.lg,
    textAlign: "center",
  },
})
