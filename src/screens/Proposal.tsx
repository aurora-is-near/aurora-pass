import { useCallback, useLayoutEffect, useMemo, useState } from "react"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { buildApprovedNamespaces, getSdkError } from "@walletconnect/utils"
import * as PreviousAppSwitcher from "../../modules/expo-previous-app-switcher"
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

    const approvedNamespaces = buildApprovedNamespaces({
      proposal: proposal.params,
      supportedNamespaces: {
        eip155: {
          chains: AURORA_CHAINS,
          methods: Object.values(EIP155_SIGNING_METHODS),
          events: ["accountsChanged", "chainChanged"],
          accounts: AURORA_CHAINS.map((chain) => `${chain}:${walletAddress}`),
        },
      },
    })

    const {
      id,
      params: { pairingTopic },
    } = proposal

    navigate("Wallet")

    try {
      await client.approveSession({
        id,
        namespaces: approvedNamespaces,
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
      await PreviousAppSwitcher.switchBack(
        "Pairing approved",
        `Please return to ${proposal.params.proposer.metadata.name} to continue.`
      )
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
