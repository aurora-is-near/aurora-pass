import { useEffect, useState } from "react"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"
import { View, StyleSheet, ScrollView, Text, Pressable } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { navigate } from "../utils/RootNavigation"
import {
  approveEIP155Request,
  rejectEIP155Request,
} from "../utils/EIP155RequestHelperUtil"
import { EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"
import { getLatestNonce, midTruncate, saveLatestNonce } from "../utils/helpers"
import { FONTS, COLORS, SIZES } from "../constants/theme"
import { BigNumber, ethers, providers } from "ethers"
import useWalletConnect from "../hooks/useWalletConnect"
import TransactionInfo from "../components/TransactionInfo"
import Icon from "../components/Icon"
import ChevronDown from "../assets/icons/ChevronDown"
import SwipeConfirm, {
  BUTTON_WIDTH,
  SLIDER_WIDTH,
} from "../components/SwipeConfirm"
import CheckIcon from "../assets/icons/Check"
import OpenLinkIcon from "../assets/icons/OpenLink"
import { SafeAreaView } from "react-native-safe-area-context"

type Props = NativeStackScreenProps<RootStackParamList, "SendTransactionModal">

const SendTransactionModal = ({ route }: Props) => {
  const [showDetails, setShowDetails] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [errorDetails, setErrorDetails] = useState("")
  const [topupFreeTx, setTopUpFreeTx] = useState(false)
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
      const queriedNonce = await provider.getTransactionCount(tx.from)
      const localNonce = await getLatestNonce(tx.from)
      const nonce = localNonce > queriedNonce ? localNonce : queriedNonce
      let transaction = {
        from: tx.from,
        to: tx.to,
        data: tx.data,
        value: BigNumber.from(tx.value ?? 0),
        // NOTE: gasPrice = 0, only free transactions available (topup with apply/google pay)
        gasPrice: BigNumber.from(0),
        nonce,
      }
      let gasLimit
      if (!tx.gas && !tx.gasLimit) {
        gasLimit = await provider.estimateGas(transaction)
      } else {
        gasLimit = BigNumber.from(tx.gas ?? tx.gasLimit)
      }
      setTransaction({ ...transaction, gasLimit })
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
        await saveLatestNonce(transaction.from, transaction.nonce + 1)
        await client?.respond({
          topic,
          response,
        })
        setCompleted(true)
      } catch (error: any) {
        console.error(error)
        if (!error?.body) {
          setError(true)
          setErrorMessage("Unexpected error.")
          setErrorDetails(error)
          return
        }
        if (error.body.includes("ERR_INCORRECT_NONCE")) {
          // NOTE: Decrement nonce in case it was wrongly bumped,
          // the queried nonce will be used next time.
          await saveLatestNonce(transaction.from, transaction.nonce - 1)
        }
        if (error.body.includes("Gas price too low")) {
          // TODO: check error message of new infra.
          setTopUpFreeTx(true)
        } else if (
          [
            "intrinsic gas too low",
            "Internal Error",
            "ERR_INCORRECT_NONCE",
            "Out Of Fund",
          ].some((err) => error.body.includes(err))
        ) {
          setErrorMessage("Failed to send the transaction.")
        } else {
          await saveLatestNonce(transaction.from, transaction.nonce + 1)
          setErrorMessage("Transaction execution failed.")
        }
        setErrorDetails(error.body)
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

  if (topupFreeTx) {
    return (
      <View>
        <Text>You're out of free transactions.</Text>
        <Pressable
          onPress={() => {
            setTopUpFreeTx(false)
            setError(false)
          }}
          style={{
            width: SLIDER_WIDTH,
            height: BUTTON_WIDTH,
            backgroundColor: COLORS.black,
            borderRadius: 9999,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: COLORS.white,
              fontSize: 18,
              fontWeight: "600",
              textAlign: "center",
            }}
          >
            Purchase
          </Text>
        </Pressable>
      </View>
    )
  }

  if (error) {
    return (
      <View>
        <Text>error</Text>
        <Text>{errorMessage}</Text>
        <Text>{errorDetails}</Text>
        <Pressable
          onPress={() => {
            onReject()
            navigate("Wallet")
          }}
          style={{
            width: SLIDER_WIDTH,
            height: BUTTON_WIDTH,
            backgroundColor: COLORS.red,
            borderRadius: 9999,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: COLORS.white,
              fontSize: 18,
              fontWeight: "600",
              textAlign: "center",
            }}
          >
            Finish
          </Text>
        </Pressable>
      </View>
    )
  }

  if (completed) {
    return (
      <View
        style={{
          flex: 1,
          position: "relative",
        }}
      >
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
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
          }}
        />
        <View
          style={{
            flex: 1,
            justifyContent: "space-between",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View />
          <View
            style={{
              alignItems: "center",
              maxWidth: 220,
            }}
          >
            <View
              style={{
                backgroundColor: COLORS.green.aurora,
                height: 140,
                width: 140,
                borderRadius: 9999,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <CheckIcon
                color={COLORS.green.mid}
                style={{
                  height: 44,
                  width: 44,
                }}
              />
            </View>
            <Text
              style={{
                ...FONTS["2xl"],
                color: COLORS.white,
                textAlign: "center",
                marginTop: 40,
              }}
            >
              You just sent {amount} ETH
            </Text>
            <Text
              style={{
                ...FONTS.sm,
                color: COLORS.white,
                opacity: 0.5,
                marginTop: SIZES.spacing.lg,
                textAlign: "center",
              }}
            >
              It should be with the recipient in about 3 seconds.
            </Text>
          </View>
          <View>
            <Pressable
              onPress={() => navigate("Wallet")}
              style={{
                width: SLIDER_WIDTH,
                height: BUTTON_WIDTH,
                backgroundColor: COLORS.green.auroraDark,
                borderRadius: 9999,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: COLORS.white,
                  fontSize: 18,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                Done
              </Text>
            </Pressable>
            <Pressable
              style={{
                paddingHorizontal: SIZES.spacing.lg,
                paddingVertical: SIZES.spacing.md,
                marginTop: SIZES.spacing.lg,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  ...FONTS.md,
                  color: COLORS.white,
                }}
              >
                View on explorer
              </Text>
              <OpenLinkIcon
                color={COLORS.white}
                style={{
                  marginTop: 4,
                  marginLeft: 5,
                  height: 9,
                  width: 9,
                }}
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
            style={{
              height: 54,
              width: 54,
              borderRadius: SIZES.radius.md,
            }}
            url={requestSession.peer.metadata?.icons[0]}
            iconSize={26}
          />
          <Text
            style={{
              ...FONTS["2xl"],
              marginTop: 20,
              maxWidth: 250,
              textAlign: "center",
            }}
          >
            Review transaction to send ETH
          </Text>
          <View
            style={{
              width: "100%",
              marginTop: 30,
              backgroundColor: COLORS.white,
              borderRadius: SIZES.radius.md,
            }}
          >
            <TransactionInfo title="Amount">{amount}</TransactionInfo>
            <TransactionInfo title="Recipient">
              {midTruncate(transaction.to, 13)}
            </TransactionInfo>

            {!showDetails ? (
              <Pressable
                style={{
                  padding: 18,
                  flexDirection: "row",
                  alignItems: "center",
                }}
                onPress={() => setShowDetails(true)}
              >
                <Text
                  style={{
                    ...FONTS.md,
                  }}
                >
                  View details
                </Text>
                <ChevronDown
                  color={COLORS.black}
                  style={{
                    marginLeft: 5,
                    marginTop: 1,
                    height: 11,
                    width: 11,
                  }}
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

        <View
          style={{
            marginTop: SIZES.spacing["2xl"],
            alignItems: "center",
          }}
        >
          <SwipeConfirm prompt="Slide to send" onComplete={onApprove} />
          <Pressable
            style={{
              paddingHorizontal: SIZES.spacing.lg,
              paddingVertical: SIZES.spacing.md,
              marginTop: SIZES.spacing.lg,
            }}
            onPress={onReject}
          >
            <Text
              style={{
                ...FONTS.md,
              }}
            >
              Reject transaction
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  )

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        padding: 20,
        // flex: 1,
        // justifyContent: "space-between",
      }}
    ></ScrollView>
  )
}

export default SendTransactionModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
  },
})
