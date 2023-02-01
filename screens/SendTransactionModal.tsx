import { useEffect, useState } from "react"
import { View, StyleSheet, ScrollView, Text, Pressable } from "react-native"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { BigNumber, ethers, providers } from "ethers"
import { SafeAreaView } from "react-native-safe-area-context"
import { RootStackParamList } from "../components/Screens"
import { LinearGradient } from "expo-linear-gradient"
import { EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"
import { navigate } from "../utils/RootNavigation"
import { midTruncate } from "../utils/helpers"
import {
  approveEIP155Request,
  rejectEIP155Request,
} from "../utils/EIP155RequestHelperUtil"
import { FONTS, COLORS, SIZES, FONTWEIGHTS } from "../constants/theme"
import SwipeConfirm, {
  BUTTON_WIDTH,
  SLIDER_WIDTH,
} from "../components/SwipeConfirm"
import useWalletConnect from "../hooks/useWalletConnect"
import TransactionInfo from "../components/TransactionInfo"
import Button from "../components/Button"
import Icon from "../components/Icon"
import ChevronDownIcon from "../assets/icons/ChevronDownIcon"
import OpenLinkIcon from "../assets/icons/OpenLinkIcon"
import CheckIcon from "../assets/icons/CheckIcon"

type Props = NativeStackScreenProps<RootStackParamList, "SendTransactionModal">

const SendTransactionModal = ({ route }: Props) => {
  const [showDetails, setShowDetails] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState(false)
  const [transaction, setTransaction] = useState<any>()
  const { client } = useWalletConnect()
  const { requestEvent, requestSession } = route.params

  // Ensure request and wallet are defined
  if (!requestEvent || !requestSession) {
    return (
      <View style={styles.container}>
        <Text>Missing request data</Text>
      </View>
    )
  }

  // Get required request data
  const { topic, params } = requestEvent
  const { request, chainId } = params

  useEffect(() => {
    ;(async () => {
      const tx = request.params[0]
      const provider = new providers.JsonRpcProvider(
        EIP155_CHAINS[chainId as TEIP155Chain].rpc
      )
      const nonce = await provider.getTransactionCount(tx.from)
      setTransaction({
        from: tx.from,
        to: tx.to,
        data: tx.data,
        value: BigNumber.from(tx.value ?? 0),
        // NOTE: try gasPrice = 0, request gas price and token approval if failed.
        gasPrice: BigNumber.from(0),
        // TODO async estimate gas.
        gasLimit: BigNumber.from(tx.gas ?? tx.gasLimit),
        // TODO async get and manage nonce.
        nonce,
      })
    })()
  }, [request])

  if (!transaction) return <></>

  const amount = ethers.utils.formatUnits(transaction.value, 18)
  const gasPrice = ethers.utils.formatUnits(transaction.gasPrice, 9)
  const gasLimit = ethers.utils.formatUnits(transaction.gasLimit, 0)
  const gasFee = transaction.gasPrice.mul(transaction.gasLimit)
  const totalFee = ethers.utils.formatUnits(gasFee, 18)

  // Handle approve action (logic varies based on request method)
  async function onApprove() {
    if (requestEvent) {
      try {
        const response = await approveEIP155Request(requestEvent, {
          walletTransaction: transaction,
        })
        await client?.respond({
          topic,
          response,
        })
        setCompleted(true)
      } catch (error) {
        console.error(error)
        setError(true)
      }
    }
  }

  // Handle reject action
  async function onReject() {
    if (requestEvent) {
      try {
        const response = rejectEIP155Request(requestEvent)
        await client?.respond({
          topic,
          response,
        })
        navigate("Wallet")
      } catch (error) {
        console.error(error)
        navigate("Wallet")
      }
    }
  }

  if (error) {
    return (
      <View>
        <Text>error</Text>
      </View>
    )
  }

  if (completed) {
    return (
      <View style={styles.completedContainer}>
        <LinearGradient
          colors={[COLORS.green.mid, COLORS.green.dark]}
          start={{
            x: 0,
            y: 0,
          }}
          end={{
            x: 1,
            y: 1,
          }}
          style={styles.completedGradient}
        />
        <View style={styles.completedInnerContainer}>
          <View />
          <View
            style={{
              alignItems: "center",
              maxWidth: 220,
            }}
          >
            <View style={styles.checkIconContainer}>
              <CheckIcon
                color={COLORS.green.mid}
                style={{
                  height: 44,
                  width: 44,
                }}
              />
            </View>
            <Text style={styles.completedHeading}>
              You just sent {amount} ETH
            </Text>
            <Text style={styles.completedParagraph}>
              It should be with the recipient in about 3 seconds.
            </Text>
          </View>
          <View>
            <Pressable onPress={() => navigate("Wallet")} style={styles.button}>
              <Text style={styles.buttonText}>Done</Text>
            </Pressable>
            <Pressable style={styles.explorerLink}>
              <Text style={styles.explorerLinkText}>View on explorer</Text>
              <OpenLinkIcon
                color={COLORS.white}
                style={styles.explorerLinkIcon}
              />
            </Pressable>
          </View>
        </View>
      </View>
    )
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: COLORS.gray.light,
      }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: SIZES.spacing.xl,
        }}
      >
        <View
          style={{
            paddingTop: SIZES.spacing.xl,
            alignItems: "center",
          }}
        >
          <Icon
            style={styles.icon}
            url={requestSession.peer.metadata?.icons[0]}
            iconSize={45}
          />
          <Text style={styles.heading}>Review transaction to send ETH</Text>
          <View style={styles.detailsContainer}>
            <TransactionInfo title="Amount">{amount}</TransactionInfo>
            <TransactionInfo title="Recipient">
              {midTruncate(transaction.to, 13)}
            </TransactionInfo>

            {!showDetails ? (
              <Pressable
                style={{
                  padding: SIZES.spacing.lg,
                  flexDirection: "row",
                  alignItems: "center",
                }}
                onPress={() => setShowDetails(true)}
              >
                <Text style={styles.viewDetailsButtonText}>View details</Text>
                <ChevronDownIcon
                  color={COLORS.black}
                  style={styles.viewDetailsButtonIcon}
                />
              </Pressable>
            ) : (
              <>
                <TransactionInfo title="Gas price">{gasPrice}</TransactionInfo>
                <TransactionInfo title="Gas limit">{gasLimit}</TransactionInfo>
                <TransactionInfo title="Gas fee">{totalFee}</TransactionInfo>
                <TransactionInfo title="Nonce">
                  {transaction.nonce}
                </TransactionInfo>
                <TransactionInfo title="Data">
                  {transaction.data}
                </TransactionInfo>
                <TransactionInfo title="Chain">
                  {EIP155_CHAINS[chainId as TEIP155Chain]?.name}
                </TransactionInfo>
                <TransactionInfo title="Method" hideBorder>
                  {request.method}
                </TransactionInfo>
              </>
            )}
          </View>
        </View>

        <View style={{ flex: 1 }} />

        <View style={styles.sliderContainer}>
          <SwipeConfirm prompt="Slide to send" onComplete={onApprove} />
          <Button
            style={{ marginTop: SIZES.spacing.md }}
            onPress={onReject}
            type="transparent"
          >
            Reject transaction
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default SendTransactionModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
  },
  icon: {
    height: 96,
    width: 96,
    borderRadius: SIZES.radius["2xl"],
  },
  heading: {
    ...FONTS["2xl"],
    marginTop: SIZES.spacing.xl,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
    maxWidth: 250,
  },
  detailsContainer: {
    width: "100%",
    marginTop: SIZES.spacing["2xl"],
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.md,
  },
  viewDetailsButtonText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
  },
  viewDetailsButtonIcon: {
    marginLeft: 5,
    marginTop: 1,
    height: 11,
    width: 11,
  },
  sliderContainer: {
    marginTop: SIZES.spacing["2xl"],
    alignItems: "center",
  },
  completedContainer: {
    flex: 1,
    position: "relative",
  },
  completedGradient: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  completedInnerContainer: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: 50,
  },
  checkIconContainer: {
    backgroundColor: COLORS.green.aurora,
    height: 140,
    width: 140,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  completedHeading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.white,
    textAlign: "center",
    marginTop: 40,
  },
  completedParagraph: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.white,
    opacity: 0.5,
    marginTop: SIZES.spacing.lg,
    textAlign: "center",
  },
  button: {
    width: SLIDER_WIDTH,
    height: BUTTON_WIDTH,
    backgroundColor: COLORS.green.auroraDark,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  explorerLink: {
    paddingHorizontal: SIZES.spacing.lg,
    paddingVertical: SIZES.spacing.md,
    marginTop: SIZES.spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  explorerLinkText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.white,
  },
  explorerLinkIcon: {
    marginTop: 4,
    marginLeft: 5,
    height: 9,
    width: 9,
  },
})
