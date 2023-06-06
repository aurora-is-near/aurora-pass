import { useLayoutEffect, useState } from "react"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { ConnectionStackParamList } from "../components/Screens"
import { View, StyleSheet, Text } from "react-native"
import { SessionTypes } from "@walletconnect/types"
import { getSdkError } from "@walletconnect/utils"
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

type Props = NativeStackScreenProps<ConnectionStackParamList, "Proposal">

const REJECT_TEXT = "Reject"
const APPROVE_TEXT = "Approve"

const Proposal = ({ route, navigation }: Props) => {
  const { walletAddress } = useWallet()
  const { client, updatePairings, deletePairing } = useWalletConnect()
  const { proposal } = route.params
  const [swipeListenerReady, setSwipeListenerReady] = useState(false)
  const analytics = useAnalytics()

  const onApprove = async () => {
    analytics.logEvent("button_click", { click_text: APPROVE_TEXT })

    if (!proposal || !client || !walletAddress) return
    const {
      id,
      params: { relays, pairingTopic },
    } = proposal

    try {
      // TODO: allow connecting to Ethereum and Goerli only for Rainbow Bridge,
      // const isRainbowBridge = proposal.params.proposer.metadata.name === "Rainbow Bridge"
      const namespaces: SessionTypes.Namespaces = {}
      const accounts = AURORA_CHAINS.map((chain) => `${chain}:${walletAddress}`)
      namespaces.eip155 = {
        accounts,
        methods: Object.values(EIP155_SIGNING_METHODS),
        events: ["accountsChanged", "chainChanged"],
      }

      navigate("Wallet")
      await client.approveSession({
        id,
        relayProtocol: relays[0].protocol,
        namespaces,
      })
      updatePairings()
    } catch (error) {
      alert(error)
      logger.log(toError(error).message)
      deletePairing(pairingTopic!)
      navigate("Wallet")
    }
  }

  const onReject = async () => {
    analytics.logEvent("button_click", { click_text: REJECT_TEXT })

    if (!proposal || !client) return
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
  }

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

  if (!proposal) return null

  const {
    params: { proposer },
  } = proposal
  const invalidNetwork = proposal.params.requiredNamespaces.eip155.chains?.some(
    (chain) => !AURORA_CHAINS.includes(chain as AuroraChain)
  )

  return (
    <View style={styles.container}>
      <View style={{ width: "100%", alignItems: "center" }}>
        <Icon
          style={styles.icon}
          url={proposer.metadata?.icons[0]}
          iconSize={45}
        />
        <Text style={styles.heading}>{proposer.metadata.name}</Text>
        <Text style={styles.paragraph}>{proposer.metadata.url}</Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoBoxTitle}>
            {proposer.metadata.name} wants permission to:
          </Text>
          {[
            "View your wallet address",
            "Check your account balance and activity",
            "Suggest transactions to approve",
          ].map((text) => (
            <View key={text} style={styles.infoBoxRow}>
              <CheckIcon width={16} height={16} color={COLORS.green[500]} />
              <Text style={styles.infoBoxRowText}>{text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoBoxTitle}>
            {proposer.metadata.name} will not be able to:
          </Text>
          <View style={styles.infoBoxRow}>
            <XIcon width={16} height={16} color={COLORS.red[500]} />
            <Text style={styles.infoBoxRowText}>
              Transfer assets without your consent
            </Text>
          </View>
        </View>
      </View>

      {invalidNetwork ? (
        <Text style={styles.warningText}>Unsupported network requested.</Text>
      ) : (
        proposer.metadata?.name === "Rainbow Bridge" && <BridgeWarning />
      )}

      <View style={{ width: "100%", marginTop: SIZES.lg }}>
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
    </View>
  )
}

export default Proposal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["4xl"],
    justifyContent: "space-between",
  },
  icon: {
    height: 96,
    width: 96,
    borderRadius: SIZES["2xl"],
  },
  heading: {
    ...FONTS["2xl"],
    marginTop: SIZES.xl,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
    marginTop: SIZES.md,
    color: COLORS.gray[900],
  },
  infoBox: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    marginTop: SIZES["2xl"],
  },
  infoBoxTitle: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
  },
  infoBoxRow: {
    marginTop: SIZES.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  infoBoxRowText: {
    marginLeft: SIZES.sm,
  },
  keyText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.medium,
    color: COLORS.gray[900],
    marginTop: 15,
  },
  valueText: { ...FONTS.md, marginTop: 3 },
  warningText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.medium,
    lineHeight: 25,
  },
})
