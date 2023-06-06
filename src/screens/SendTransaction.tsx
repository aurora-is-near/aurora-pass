import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  Pressable,
  Alert,
} from "react-native"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { BigNumber, constants, utils } from "ethers"
import { SafeAreaView } from "react-native-safe-area-context"
import { formatJsonRpcError } from "@json-rpc-tools/utils"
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
import SwipeConfirm, { BUTTON_WIDTH } from "../components/SwipeConfirm"
import useWalletConnect from "../hooks/useWalletConnect"
import TransactionInfo from "../components/TransactionInfo"
import Button from "../components/Button"
import Icon from "../components/Icon"
import ChevronDownIcon from "../icons/ChevronDownIcon"
import { getBorealisProvider } from "../utils/provider"
import { TokenInfo, WalletTransaction } from "../types/custom"
import useWallet from "../hooks/useWallet"
import { TransactionDescription } from "ethers/lib/utils"
import parseTxData, {
  ERC20_APPROVE_SIGHASH,
  erc20ApproveInterface,
} from "../utils/parseTxData"
import useBalances from "../hooks/useBalances"
import SetApproveAmount from "../components/SetApproveAmount"
import getGasPrice from "../utils/getGasPrice"
import Spinner from "../components/Spinner"
import getBigNumberAmount from "../utils/getBigNumberAmount"
import Failure from "../components/Failure"
import Success from "../components/Success"
import { useUserProfile } from "../hooks/useUserProfile"
import { logger } from "../logger"
import { toError } from "../utils/errors"
import { useAnalytics } from "../hooks/useAnalytics"
import BridgeWarning from "../components/BridgeWarning"

type Props = NativeStackScreenProps<RootStackParamList, "SendTransaction">

const REJECT_TEXT = "Reject transaction"
const APPROVE_TEXT = "Slide to send"

const SendTransaction = ({ route, navigation }: Props) => {
  const { userProfile } = useUserProfile()
  const { walletAddress, getSignerWallet } = useWallet()
  const { tokenLists, refetch } = useBalances()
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
  const analytics = useAnalytics()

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
      logger.log(String(requestSession))
      logger.log(String(requestEvent))
      try {
        // NOTE: AuroraPass deal api token required to get free transactions on mainnet and testnet,
        // but Innovation silo transaction fees paid in INNO.
        if (
          !userProfile?.borealis_api_token &&
          chainId !== "eip155:1313161556"
        ) {
          Alert.alert(
            "Failed to get Borealis Auth Token, free AP transactions not available."
          )
          return
        }
        const provider = await getBorealisProvider({
          chainId: chainId as TEIP155Chain,
          topic,
          walletAuthToken: userProfile?.borealis_api_token,
        })
        // NOTE: Aurora/NEAR wallet doesn't queue transaction requests (instant result without receipt)
        // So if user starts another request, reset the current request.
        resetRequest()
        const tx = request.params[0]
        if (tx.from.toLowerCase() !== walletAddress?.toLowerCase()) {
          throw new Error("Invalid request: wrong wallet address.")
        }
        const [queriedNonce, localNonce, gasPrice, _] = await Promise.all([
          provider.getTransactionCount(tx.from),
          getLatestNonce(tx.from, chainId as TEIP155Chain),
          getGasPrice(chainId as TEIP155Chain, provider),
          (async () => {
            try {
              if (tx.data && tx.to) {
                setParsedData(await parseTxData(tx, chainId as TEIP155Chain))
              }
            } catch (error) {
              logger.error(
                new Error(
                  `Parsed tx data not available: ${toError(error).message}`
                )
              )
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
      } catch (error: any) {
        logger.error(error)
        setError(true)
        setErrorMessage(
          `Failed to parse transaction request from ${requestSession.peer.metadata.name}`
        )
        const errorDetails = error.body ?? error.message ?? error.toString()
        setErrorDetails(errorDetails)
        await client?.respondSessionRequest({
          topic,
          response: formatJsonRpcError(requestEvent.id, errorDetails),
        })
      }
    })()
  }, [request])

  // Handle approve action (logic varies based on request method)
  const onApprove = useCallback(async () => {
    analytics.logEvent("button_click", { click_text: APPROVE_TEXT })

    if (!walletAddress) return
    if (!requestEvent || !transaction) return

    let requestResult: RequestResult | undefined = undefined

    const wallet = await getSignerWallet({
      address: walletAddress,
      skipAuth: true,
    })

    if (!wallet) {
      setErrorMessage(`No wallet found with address ${walletAddress}`)

      return
    }
    const provider = await getBorealisProvider({
      chainId: chainId as TEIP155Chain,
      topic,
      walletAuthToken: userProfile?.borealis_api_token,
    })

    try {
      setSending(true)
      requestResult = await approveEIP155Request(requestEvent, {
        tx: transaction,
        wallet,
        provider,
      })
    } catch (error: any) {
      setSending(false)
      logger.error(error)
      if (error.message?.includes("Authentication needed")) {
        // FaceId failed to get signer.
        Alert.alert("Authentication failed.")
        throw error
      }
      if (error.body?.includes("ERR_INCORRECT_NONCE")) {
        // NOTE: Reset local nonce, the queried nonce will be used next time.
        await saveLatestNonce(transaction.from, chainId as TEIP155Chain, 0)
      }
      const errorDetails = error.body ?? error.message ?? error.toString()
      if (error.body?.includes("Gas price too low")) {
        setTopUpFreeTx(true)
      } else {
        setError(true)
        setErrorMessage("Error sending transaction.")
        setErrorDetails(errorDetails)
      }
      await client?.respondSessionRequest({
        topic,
        response: formatJsonRpcError(requestEvent.id, errorDetails),
      })
      throw error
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
    await refetch()
  }, [
    requestEvent,
    requestSession,
    topic,
    transaction,
    chainId,
    parsedData,
    walletAddress,
    refetch,
  ])

  // Handle reject action
  const onReject = useCallback(async () => {
    analytics.logEvent("button_click", { click_text: REJECT_TEXT })

    if (requestEvent) {
      navigate("Wallet")
      try {
        const response = rejectEIP155Request(requestEvent)
        await client?.respondSessionRequest({
          topic,
          response,
        })
      } catch (error) {
        logger.error(error)
      }
    }
  }, [requestEvent, topic, analytics])

  const approvedToken = tokenLists?.[chainId as TEIP155Chain]?.find(
    (t: TokenInfo) => t.address.toLowerCase() === transaction?.to?.toLowerCase()
  )

  // Edit transaction data with user input.
  const onEditErc20Approve = useCallback(
    async (approveAmount: string) => {
      if (!parsedData) return
      const newData = erc20ApproveInterface.encodeFunctionData("approve", [
        parsedData.args[0],
        approveAmount
          ? getBigNumberAmount(approveAmount, approvedToken?.decimals ?? 0)
          : constants.MaxUint256,
      ])
      setTransaction(
        (transaction) => transaction && { ...transaction, data: newData }
      )
      setParsedData(
        erc20ApproveInterface.parseTransaction({
          data: newData,
        })
      )
    },
    [parsedData, approvedToken]
  )

  if (!transaction && !error) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Spinner color={COLORS.gray[900]} />
      </View>
    )
  }

  if (error) {
    const explorerLink = transaction?.hash
      ? `${EIP155_CHAINS[chainId as TEIP155Chain].explorer}/tx/${
          transaction.hash
        }`
      : undefined
    return (
      <Failure
        heading={errorMessage}
        onContinue={() => navigate("Wallet")}
        onContinueText="Go back to wallet"
        explorerLink={explorerLink}
      />
    )
  }

  if (topupFreeTx) {
    return (
      <Failure
        heading="You are out of free transactions."
        subHeading="Top up your transactions to continue."
        onContinue={() => logger.log("TODO: top up screen")}
        onContinueText="Top up transactions"
        onContinueAlt={() => navigate("Wallet")}
        onContinueAltText="Go back to wallet"
      />
    )
  }

  if (completed) {
    const explorerLink = transaction?.hash
      ? `${EIP155_CHAINS[chainId as TEIP155Chain].explorer}/tx/${
          transaction.hash
        }`
      : undefined
    return (
      <Success
        heading="Transaction succeeded"
        subHeading="You may return to the app."
        explorerLink={explorerLink}
        onContinue={() => navigate("Wallet")}
      />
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
        backgroundColor: COLORS.gray[100],
      }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: SIZES.xl,
        }}
        alwaysBounceVertical={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            paddingTop: SIZES.xl,
            alignItems: "center",
          }}
        >
          <Icon
            style={styles.icon}
            url={requestSession.peer.metadata?.icons[0]}
            iconSize={45}
          />
          <Text style={styles.heading}>Review transaction</Text>
          {requestSession.peer.metadata.name === "Rainbow Bridge" && (
            <BridgeWarning />
          )}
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
                  padding: SIZES.lg,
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
                {parsedData && (
                  <TransactionInfo title="Parsed Data">
                    {`${parsedData.signature}\n${JSON.stringify(
                      parsedData.args.map((arg) => arg.toString())
                    )}`}
                  </TransactionInfo>
                )}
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
          <SwipeConfirm prompt={APPROVE_TEXT} onComplete={onApprove} />
          <Button
            style={{ marginTop: SIZES.md }}
            onPress={onReject}
            disabled={sending}
            type="transparent"
          >
            {REJECT_TEXT}
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default SendTransaction

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[100],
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
    maxWidth: 250,
  },
  detailsContainer: {
    width: "100%",
    marginTop: SIZES["2xl"],
    backgroundColor: COLORS.white,
    borderRadius: SIZES.md,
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
    marginTop: SIZES["2xl"],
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
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["4xl"],
  },
  completedHeading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.white,
    textAlign: "center",
    marginTop: SIZES["4xl"],
  },
  completedParagraph: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.white,
    opacity: 0.5,
    marginTop: SIZES.lg,
    textAlign: "center",
  },
  button: {
    width: "100%",
    height: BUTTON_WIDTH,
    backgroundColor: COLORS.auroraDark,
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
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    marginTop: SIZES.lg,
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
