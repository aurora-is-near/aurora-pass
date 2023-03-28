import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import { View, StyleSheet, ScrollView, Text, Pressable } from "react-native"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { BigNumber, constants, utils } from "ethers"
import { SafeAreaView } from "react-native-safe-area-context"
import * as Linking from "expo-linking"
import { LinearGradient } from "expo-linear-gradient"
import { RootStackParamList } from "../components/Screens"
import { EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"
import { navigate } from "../utils/RootNavigation"
import { midTruncate } from "../utils/helpers"
import { getLatestNonce, saveLatestNonce } from "../utils/localNonces"
import { saveTransaction } from "../utils/localTransactions"
import {
  RequestResult,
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
import { getBorealisProvider } from "../utils/provider"
import { TokenInfo, WalletTransaction } from "../types/custom"
import useWallet from "../hooks/useWallet"
import { TransactionDescription } from "ethers/lib/utils"
import parseTxData, {
  ERC20_APPROVE_SIGHASH,
  erc20ApproveInterface,
} from "../utils/parseTxData"
import { AURORA_PLUS_API_KEY } from "@env"
import { saveBorealisAuthToken } from "../utils/borealisAuthTokens"
import useBalances from "../hooks/useBalances"
import SetApproveAmount from "../components/SetApproveAmount"

type Props = NativeStackScreenProps<RootStackParamList, "SendTransactionModal">

const SendTransactionModal = ({ route, navigation }: Props) => {
  const { walletAddress } = useWallet()
  const { tokenLists } = useBalances()
  const [showDetails, setShowDetails] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [errorDetails, setErrorDetails] = useState("")
  const [topupFreeTx, setTopUpFreeTx] = useState(false)
  const [transaction, setTransaction] = useState<WalletTransaction>()
  const [parsedData, setParsedData] = useState<TransactionDescription>()
  const [swipeListenerReady, setSwipeListenerReady] = useState(false)
  const { client } = useWalletConnect()
  const { requestEvent, requestSession } = route.params

  const resetRequest = useCallback(() => {
    setShowDetails(false)
    setCompleted(false)
    setSending(false)
    setError(false)
    setErrorMessage("")
    setErrorDetails("")
    setTopUpFreeTx(false)
    setTransaction(undefined)
    setParsedData(undefined)
  }, [])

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
    ;(async () => {
      console.log(requestSession, requestEvent)
      // NOTE: use api key for testing until account based free tx available in infra.
      if (!AURORA_PLUS_API_KEY)
        throw new Error("Set AURORA_PLUS_API_KEY in .env")
      await saveBorealisAuthToken(topic, AURORA_PLUS_API_KEY) // TODO delete

      try {
        // NOTE: Aurora/NEAR wallet doesn't queue transaction requests (instant result without receipt)
        // So if user starts another request, reset the current request.
        resetRequest()
        const tx = request.params[0]
        const provider = await getBorealisProvider(
          chainId as TEIP155Chain,
          topic
        )
        const [queriedNonce, localNonce, gasPrice, _] = await Promise.all([
          provider.getTransactionCount(tx.from),
          getLatestNonce(tx.from, chainId as TEIP155Chain),
          (async () => {
            try {
              if (chainId === "eip155:1313161556") {
                // NOTE: innovation silo doesn't have free transactions so query gasPrice.
                const gasPrice = await provider.getGasPrice()
                return gasPrice
              } else {
                // NOTE: only free transactions available on Aurora (topup with apple/google pay)
                return BigNumber.from(0)
              }
            } catch (error) {
              console.log("Failed to query gasPrice", error)
            }
          })(),
          (async () => {
            try {
              if (tx.data && tx.to) {
                setParsedData(await parseTxData(tx, chainId as TEIP155Chain))
              }
            } catch (error) {
              console.log("Parsed tx data not available:", error)
            }
          })(),
        ])
        const nonce = localNonce > queriedNonce ? localNonce : queriedNonce
        let transaction = {
          from: tx.from,
          to: tx.to,
          data: tx.data,
          value: BigNumber.from(tx.value ?? 0),
          gasPrice,
          nonce,
          type: 0,
          chainId: EIP155_CHAINS[chainId as TEIP155Chain].chainId,
        }
        let gasLimit
        if (!tx.gas && !tx.gasLimit) {
          gasLimit = await provider.estimateGas(transaction)
        } else {
          gasLimit = BigNumber.from(tx.gas ?? tx.gasLimit)
        }
        setTransaction({ ...transaction, gasLimit })
      } catch (error) {
        console.error(error)
        setError(true)
        setErrorMessage(
          `Failed to parse transaction request from ${requestSession.peer.metadata.name}`
        )
      }
    })()
  }, [request])

  // Handle approve action (logic varies based on request method)
  const onApprove = useCallback(async () => {
    if (!walletAddress) return
    if (!requestEvent || !transaction) return
    let requestResult: RequestResult | undefined = undefined
    try {
      setSending(true)
      requestResult = await approveEIP155Request(requestEvent, {
        tx: transaction,
        walletAddress,
      })
    } catch (error: any) {
      setSending(false)
      console.error(error)
      if (error.message?.includes("Authentication needed")) {
        // FaceId failed to get signer.
        throw error
      }
      if (error.body?.includes("ERR_INCORRECT_NONCE")) {
        // NOTE: Decrement nonce in case it was wrongly bumped,
        // the queried nonce will be used next time.
        await saveLatestNonce(
          transaction.from,
          chainId as TEIP155Chain,
          transaction.nonce - 1
        )
      }
      if (error.body?.includes("Gas price too low")) {
        setTopUpFreeTx(true)
      } else {
        setError(true)
        setErrorMessage("Error sending transaction.")
        setErrorDetails(error.body ?? error.message ?? error.toString())
      }
      const rejectResponse = rejectEIP155Request(requestEvent)
      await client?.respondSessionRequest({
        topic,
        response: rejectResponse,
      })
      return
    }
    const { response, result, error } = requestResult
    let status = "succeded"
    if (error) {
      setError(true)
      setErrorMessage("Transaction execution failed.")
      setErrorDetails(error.body ?? error.message ?? error.toString())
      status = "failed"
    }
    await saveLatestNonce(
      transaction.from,
      chainId as TEIP155Chain,
      transaction.nonce + 1
    )
    // Update transaction containing hash.
    setTransaction(() => result.tx)
    await saveTransaction({
      hash: result.tx!.hash!,
      type: "dapp",
      status,
      date: new Date().toISOString(),
      tx: result.tx!,
      parsedData,
      dappName: requestSession.peer.metadata.name,
      dappUrl: requestSession.peer.metadata.url,
      dappIcon: requestSession.peer.metadata.icons[0],
    })
    setCompleted(true)
    setSending(false)
    await client?.respondSessionRequest({
      topic,
      response,
    })
  }, [requestEvent, requestSession, topic, transaction, chainId])

  // Handle reject action
  const onReject = useCallback(async () => {
    if (requestEvent) {
      navigate("Wallet")
      try {
        const response = rejectEIP155Request(requestEvent)
        await client?.respondSessionRequest({
          topic,
          response,
        })
      } catch (error) {
        console.error(error)
      }
    }
  }, [requestEvent, topic])

  const approvedToken = tokenLists?.[chainId as TEIP155Chain]?.find(
    (t: TokenInfo) => t.address.toLowerCase() === transaction?.to?.toLowerCase()
  )

  // Edit transaction data with user input.
  const onEditErc20Approve = useCallback(
    async (approveAmount: string) => {
      if (!parsedData || !transaction) return
      const newData = erc20ApproveInterface.encodeFunctionData("approve", [
        parsedData.args[0],
        approveAmount
          ? utils.parseUnits(approveAmount, approvedToken?.decimals ?? 0)
          : constants.MaxUint256,
      ])
      setTransaction(
        (transaction) => transaction && { ...transaction, data: newData }
      )
      setParsedData(
        await parseTxData(
          { to: transaction.to, data: newData },
          chainId as TEIP155Chain
        )
      )
    },
    [parsedData, transaction, approvedToken]
  )

  if (!transaction && !error) {
    return (
      <View>
        <Text>Loading</Text>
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
        {completed && transaction?.hash && (
          <Pressable
            onPress={() =>
              Linking.openURL(
                `${EIP155_CHAINS[chainId as TEIP155Chain].explorer}/tx/${
                  transaction?.hash
                }`
              )
            }
            style={styles.explorerLink}
          >
            <Text style={styles.explorerLinkText}>View on explorer</Text>
            <OpenLinkIcon
              color={COLORS.white}
              style={styles.explorerLinkIcon}
            />
          </Pressable>
        )}
      </View>
    )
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
            <Text style={styles.completedHeading}>Transaction succeded</Text>
            <Text style={styles.completedParagraph}>
              You may return to the app.
            </Text>
          </View>
          <View>
            <Pressable onPress={() => navigate("Wallet")} style={styles.button}>
              <Text style={styles.buttonText}>Done</Text>
            </Pressable>
            {transaction?.hash && (
              <Pressable
                onPress={() =>
                  Linking.openURL(
                    `${EIP155_CHAINS[chainId as TEIP155Chain].explorer}/tx/${
                      transaction.hash
                    }`
                  )
                }
                style={styles.explorerLink}
              >
                <Text style={styles.explorerLinkText}>View on explorer</Text>
                <OpenLinkIcon
                  color={COLORS.white}
                  style={styles.explorerLinkIcon}
                />
              </Pressable>
            )}
          </View>
        </View>
      </View>
    )
  }

  if (!transaction) return <></>

  const amount = utils.formatUnits(transaction.value, 18)
  const gasPrice = utils.formatUnits(transaction.gasPrice, 9)
  const gasLimit = utils.formatUnits(transaction.gasLimit, 0)
  const gasFee = transaction.gasPrice.mul(transaction.gasLimit)
  const totalFee = utils.formatUnits(gasFee, 18)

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
        alwaysBounceVertical={false}
        keyboardShouldPersistTaps="handled"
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
          <Text style={styles.heading}>Review transaction</Text>
          <View style={styles.detailsContainer}>
            {!transaction.value.isZero() && (
              <TransactionInfo
                title={`Value (${
                  EIP155_CHAINS[chainId as TEIP155Chain].nativeCurrency.symbol
                })`}
              >
                {amount}
              </TransactionInfo>
            )}
            <TransactionInfo title="Recipient">
              {transaction.to ? midTruncate(transaction.to) : "Deploy contract"}
            </TransactionInfo>
            {parsedData?.sighash === ERC20_APPROVE_SIGHASH ? (
              <SetApproveAmount
                spender={parsedData.args[0]}
                amount={parsedData.args[1]}
                tokenAddress={transaction.to}
                tokenInfo={approvedToken}
                onSubmit={onEditErc20Approve}
              />
            ) : parsedData ? (
              <TransactionInfo title="Function">
                {parsedData.name}
              </TransactionInfo>
            ) : null}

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
                  {transaction.nonce.toString()}
                </TransactionInfo>
                <TransactionInfo title="Data">
                  {transaction.data}
                </TransactionInfo>
                {parsedData && (
                  <TransactionInfo title="Parsed Data">
                    {`${parsedData.signature}\n${JSON.stringify(
                      parsedData.args.map((arg) => arg.toString())
                    )}`}
                  </TransactionInfo>
                )}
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
            disabled={sending}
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
