import React, { useCallback, useEffect, useLayoutEffect, useState } from "react"
import {
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { BigNumber, constants, utils } from "ethers"
import { formatJsonRpcError } from "@json-rpc-tools/utils"
import { RootStackParamList } from "../types/navigation"
import { EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"
import { navigate } from "../utils/RootNavigation"
import { saveLatestNonce } from "../utils/localNonces"
import { saveTransaction } from "../utils/localTransactions"
import {
  approveEIP155Request,
  rejectEIP155Request,
  RequestResult,
} from "../utils/EIP155RequestHelperUtil"
import useWalletConnect from "../hooks/useWalletConnect"
import TransactionInfo from "../components/TransactionInfo"
import Icon from "../components/Icon"
import { getBorealisProvider } from "../utils/provider"
import {
  SavedTransactionStatus,
  Token,
  TokenInfo,
  WalletTransaction,
} from "../types/custom"
import useWallet from "../hooks/useWallet"
import parseTxData, {
  ERC20_APPROVE_SIGHASH,
  erc20ApproveInterface,
  TransactionDescription,
} from "../utils/parseTxData"
import useBalances from "../hooks/useBalances"
import SetApproveAmount from "../components/SetApproveAmount"
import getGasPrice from "../utils/getGasPrice"
import getBigNumberAmount from "../utils/getBigNumberAmount"
import ErrorScreen from "../components/ErrorScreen"
import Success from "../components/Success"
import { useUserProfile } from "../hooks/useUserProfile"
import { logger } from "../logger"
import { toError } from "../utils/errors"
import { useAnalytics } from "../hooks/useAnalytics"
import BridgeWarning from "../components/BridgeWarning"
import { useRemainingTransactions } from "../hooks/useRemainingTransactions"
import { getDappIcon } from "../utils/icons"
import { UnauthenticatedDeviceError, UnsecuredDeviceError } from "../errors"
import {
  showUnauthenticatedDeviceAlert,
  showUnsecuredDeviceAlert,
} from "../utils/alerts"
import FailingTxWarning from "../components/FailingTxWarning"
import ModalScreen from "../components/ModalScreen"
import Container from "../components/Container"
import Button from "../components/Button"
import TransactionModalLoader from "./TransactionModalLoader"

type Props = NativeStackScreenProps<RootStackParamList, "SendTransaction">

const REJECT_TEXT = "Reject"
const CONFIRM_TEXT = "Confirm"
const SPENDING_CAP_TEXT = "Set spending cap"

const SendTransaction = ({ route, navigation }: Props) => {
  const { userProfile } = useUserProfile()
  const { walletAddress, getSignerWallet } = useWallet()
  const { tokenLists, balances, refetch } = useBalances()
  const { refreshRemainingTransactions } = useRemainingTransactions()
  const [completed, setCompleted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [errorDetails, setErrorDetails] = useState("")
  const [topupFreeTx, setTopUpFreeTx] = useState(false)
  const [transaction, setTransaction] = useState<WalletTransaction>()
  const [parsedData, setParsedData] = useState<TransactionDescription>()
  const [failingTxWarning, setFailingTxWarning] = useState<string | undefined>()
  const [swipeListenerReady, setSwipeListenerReady] = useState(false)
  const { client } = useWalletConnect()
  const { requestEvent, requestSession } = route.params
  const analytics = useAnalytics()
  const isApprove = parsedData?.sighash === ERC20_APPROVE_SIGHASH

  const resetRequest = useCallback(() => {
    setCompleted(false)
    setSending(false)
    setError(false)
    setErrorMessage("")
    setErrorDetails("")
    setTopUpFreeTx(false)
    setTransaction(undefined)
    setParsedData(undefined)
    setFailingTxWarning(undefined)
  }, [])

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
    if (!requestSession) {
      return
    }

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

        const [queriedNonce, gasPrice] = await Promise.all([
          provider.getTransactionCount(tx.from),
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

        // const nonce = localNonce > queriedNonce ? localNonce : queriedNonce
        const nonce = queriedNonce
        const transaction = {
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
        let reason
        try {
          gasLimit = await provider.estimateGas(transaction)
        } catch (error) {
          try {
            const result = await provider.call(transaction)
            reason = new TextDecoder().decode(utils.arrayify(result)).slice(2)
            setFailingTxWarning(
              `Warning, this transaction will fail due to error: ${reason}`
            )
          } catch (error) {
            setFailingTxWarning(
              `Warning, this transaction will fail due to an unknown error`
            )
          }
        }

        // NOTE: If the dApp provided a gasLimit, use it but warn the user if the tx will fail.
        // Otherwise show an error because the user will not know how to edit the gas and the dApp
        // should have requested the transaction correctly.
        if (tx.gas || tx.gasLimit) {
          gasLimit = BigNumber.from(tx.gas ?? tx.gasLimit)
        }
        if (!gasLimit) {
          throw new Error(
            `Transaction execution will fail ${
              reason ? `due to error: ${reason}` : "due to an unknown error"
            }`
          )
        }

        setTransaction({ ...transaction, gasLimit })
      } catch (error: any) {
        logger.error(error)
        setError(true)
        setErrorMessage(
          `Failed to parse transaction request from ${requestSession.peer.metadata.name}`
        )
        const errDetails = error.body ?? error.message ?? error.toString()

        setErrorDetails(`${errDetails.slice(0, 200)}`)
        await client?.respondSessionRequest({
          topic,
          response: formatJsonRpcError(requestEvent.id, errDetails),
        })
      }
    })()
  }, [
    chainId,
    client,
    request,
    requestEvent,
    requestSession,
    resetRequest,
    topic,
    userProfile?.borealis_api_token,
    walletAddress,
  ])

  // Handle approve action (logic varies based on request method)
  const onApprove = useCallback(async () => {
    analytics.logEvent("button_click", {
      click_text: isApprove ? SPENDING_CAP_TEXT : CONFIRM_TEXT,
    })

    if (!walletAddress || !requestSession || !requestEvent || !transaction) {
      return
    }

    let requestResult: RequestResult | undefined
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

      if (error instanceof UnauthenticatedDeviceError) {
        showUnauthenticatedDeviceAlert()

        throw error
      }

      if (error.body?.includes("ERR_INCORRECT_NONCE")) {
        // NOTE: Reset local nonce, the queried nonce will be used next time.
        await saveLatestNonce(transaction.from, chainId as TEIP155Chain, 0)
      }

      const errDetails = error.body ?? error.message ?? error.toString()

      if (error.body?.includes("Gas price too low")) {
        setTopUpFreeTx(true)
      } else {
        setError(true)
        setErrorMessage("Error sending transaction.")
        setErrorDetails(errDetails)
      }

      await client?.respondSessionRequest({
        topic,
        response: formatJsonRpcError(requestEvent.id, errDetails),
      })
      throw error
    }

    const { response, result, error } = requestResult
    let status: SavedTransactionStatus = "pending"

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
      dappIcon: getDappIcon(requestSession.peer.metadata),
    })
    setCompleted(true)
    setSending(false)
    await client?.respondSessionRequest({
      topic,
      response,
    })
    refreshRemainingTransactions()
    await refetch()
  }, [
    analytics,
    walletAddress,
    requestEvent,
    transaction,
    getSignerWallet,
    chainId,
    topic,
    userProfile?.borealis_api_token,
    parsedData,
    requestSession,
    client,
    refetch,
    refreshRemainingTransactions,
    isApprove,
  ])

  // Handle reject action
  const onReject = useCallback(async () => {
    analytics.logEvent("button_click", { click_text: REJECT_TEXT })

    if (requestEvent) {
      navigate("HomeTabs")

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
  }, [analytics, requestEvent, client, topic])

  const approvedToken = tokenLists?.[chainId as TEIP155Chain]?.find(
    (t: TokenInfo) => t.address.toLowerCase() === transaction?.to?.toLowerCase()
  )
  const nativeToken = balances?.find(
    (t: Token) =>
      t.address === "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" &&
      t.chain === (chainId as TEIP155Chain)
  )

  // Edit transaction data with user input.
  const onEditErc20Approve = useCallback(
    async (approveAmount: string) => {
      if (!parsedData?.args) {
        return
      }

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

  if (!transaction && !error) {
    return <TransactionModalLoader />
  }

  if (error) {
    const explorerLink = transaction?.hash
      ? `${EIP155_CHAINS[chainId as TEIP155Chain].explorer}/tx/${
          transaction.hash
        }`
      : undefined

    return (
      <ErrorScreen
        heading={errorMessage}
        subHeading={errorDetails}
        onContinue={() => navigate("HomeTabs")}
        onContinueText="Go back to wallet"
        explorerLink={explorerLink}
      />
    )
  }

  if (topupFreeTx) {
    return (
      <ErrorScreen
        heading="You are out of free transactions."
        subHeading="Top up your transactions to continue."
        onContinue={() => navigate("HomeTabs")}
        onContinueText="Go back to wallet"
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
        heading="Transaction sent"
        subHeading="You may return to the app."
        explorerLink={explorerLink}
        onContinue={() => navigate("HomeTabs")}
      />
    )
  }

  if (!transaction) {
    return <></>
  }

  const amount = utils.formatUnits(transaction.value, 18)
  const gasPrice = utils.formatUnits(transaction.gasPrice, 9)
  const gasLimit = utils.formatUnits(transaction.gasLimit, 0)
  const gasFee = transaction.gasPrice.mul(transaction.gasLimit)
  const totalFee = utils.formatUnits(gasFee, 18)
  const nativeCurrencySymbol =
    EIP155_CHAINS[chainId as TEIP155Chain].nativeCurrency.symbol
  const cannotPayTxFee = nativeToken?.balance?.lt(gasFee.add(transaction.value))

  return (
    <ModalScreen className="!pt-10">
      <Pressable
        onPress={Keyboard.dismiss}
        accessible={false}
        className="flex-1"
      >
        <ScrollView
          alwaysBounceVertical={false}
          contentContainerClassName="flex-grow justify-between"
        >
          <Container
            className="items-center pb-4"
            onStartShouldSetResponder={() => true}
          >
            <Icon
              className="w-[72] h-[72] rounded-2xl border border-slate-200"
              url={getDappIcon(requestSession.peer.metadata)}
              iconSize={50}
            />
            <Text className="flex mt-3 text-2xl leading-7 tracking-tighter text-center font-sans-bold">
              <Text className="text-slate-900">Review transaction</Text>
              {"\n"}
              <Text className="text-slate-500">
                {requestSession.peer.metadata.name}
              </Text>
            </Text>
            <Text className="mt-1 font-sans text-sm text-center text-slate-500">
              {requestSession.peer.metadata.url}
            </Text>

            <View className="gap-y-2.5 mt-6 w-full">
              {requestSession.peer.metadata.name === "Rainbow Bridge" && (
                <BridgeWarning />
              )}

              {parsedData ? (
                <View className="p-4 bg-slate-100 rounded-xl gap-y-6">
                  {isApprove && parsedData.args?.length === 2 ? (
                    <SetApproveAmount
                      spender={parsedData.args[0]}
                      amount={parsedData.args[1]}
                      tokenAddress={transaction.to}
                      tokenInfo={approvedToken}
                      onSubmit={onEditErc20Approve}
                    />
                  ) : (
                    <TransactionInfo title="Function">
                      {parsedData.nearFunctionName ?? parsedData.name ?? ""}
                    </TransactionInfo>
                  )}
                </View>
              ) : null}

              <View className="p-4 bg-slate-100 rounded-xl gap-y-6">
                {!transaction.value.isZero() && (
                  <TransactionInfo title={`Value (${nativeCurrencySymbol})`}>
                    {amount}
                  </TransactionInfo>
                )}

                <TransactionInfo title="Recipient" direction="column">
                  {parsedData?.nearReceiverId ??
                    transaction.to ??
                    "Deploy contract"}
                </TransactionInfo>
              </View>

              <View className="p-4 bg-slate-100 rounded-xl gap-y-6">
                <TransactionInfo title={`Value (${nativeCurrencySymbol})`}>
                  {utils.formatUnits(transaction.value, 18)}
                </TransactionInfo>
                <TransactionInfo title="Gas price">{gasPrice}</TransactionInfo>
                <TransactionInfo title="Gas limit">{gasLimit}</TransactionInfo>
                <TransactionInfo title={`Gas fee (${nativeCurrencySymbol})`}>
                  {totalFee}
                </TransactionInfo>
                <TransactionInfo title="Nonce">
                  {transaction.nonce.toString()}
                </TransactionInfo>
                <TransactionInfo title="Chain">
                  {EIP155_CHAINS[chainId as TEIP155Chain]?.name}
                </TransactionInfo>
              </View>

              <View className="p-4 bg-slate-100 rounded-xl gap-y-6">
                {parsedData?.nearData && (
                  <TransactionInfo title="NEAR Action Data" direction="column">
                    {JSON.stringify(parsedData.nearData)}
                  </TransactionInfo>
                )}
                {parsedData?.args && (
                  <TransactionInfo title="Parsed Data" direction="column">
                    {`${parsedData.signature}\n${JSON.stringify(
                      parsedData.args.map((arg) => arg.toString())
                    )}`}
                  </TransactionInfo>
                )}
                <TransactionInfo title="Data" direction="column">
                  {transaction.data}
                </TransactionInfo>
              </View>
            </View>
          </Container>
        </ScrollView>

        <Container className="gap-3 p-4 bg-white border-t border-slate-200">
          {failingTxWarning && <FailingTxWarning message={failingTxWarning} />}
          {cannotPayTxFee && (
            <FailingTxWarning
              message={`You do not have enough NEAR in your account to pay for transaction fees, deposit ${nativeCurrencySymbol} from another account`}
            />
          )}
          <Button onPress={onApprove} disabled={sending || cannotPayTxFee}>
            {isApprove ? SPENDING_CAP_TEXT : CONFIRM_TEXT}
          </Button>
          <Button type="outline" onPress={onReject} disabled={sending}>
            {REJECT_TEXT}
          </Button>
        </Container>
      </Pressable>
    </ModalScreen>
  )
}

export default SendTransaction
