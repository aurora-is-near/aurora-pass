import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  LogBox,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { parseUnits } from "ethers/lib/utils"
import { BigNumber, providers, utils } from "ethers"
import { navigate, navigationRef } from "../../utils/RootNavigation"
import { SendStackParamList } from "../../components/Screens"
import { COLORS } from "../../constants/theme"

import useWallet from "../../hooks/useWallet"

import TokenAmount from "../../components/TokenAmount"
import TokenIcon from "../../components/TokenIcon"
import { EIP155_CHAINS } from "../../utils/EIP155Data"
import { saveLatestNonce } from "../../utils/localNonces"
import getGasPrice from "../../utils/getGasPrice"
import { saveTransaction } from "../../utils/localTransactions"
import Success from "../../components/Success"
import getBigNumberAmount from "../../utils/getBigNumberAmount"
import sendAuroraTransaction from "../../utils/sendAuroraTransaction"
import useBalances from "../../hooks/useBalances"
import { useUserProfile } from "../../hooks/useUserProfile"
import { logger } from "../../logger"
import ModalScreen from "../../components/ModalScreen"
import { UnauthenticatedDeviceError, UnsecuredDeviceError } from "../../errors"
import {
  showUnauthenticatedDeviceAlert,
  showUnsecuredDeviceAlert,
} from "../../utils/alerts"
import { SavedTransactionStatus } from "../../types/custom"
import KeyboardAvoidingBottomView from "../KeyboardAvoidingBottomView"
import Container from "../../components/Container"
import Button from "../../components/Button"
import AvatarIcon2 from "../../icons/AvatarIcon2"
import ArrowLeftSmIcon from "../../icons/ArrowLeftSmIcon"
import { midTruncate } from "../../utils/helpers"
import { useRemainingTransactions } from "../../hooks/useRemainingTransactions"
import formatMoney from "../../utils/formatMoney"

type Props = NativeStackScreenProps<SendStackParamList, "SendReview">
type ErrorType = "unknown" | "topUpFreeTx" | null

const SendReview = ({ route }: Props) => {
  const { amount, token, toAddress } = route.params
  const { userProfile } = useUserProfile()
  const { walletAddress, getSignerWallet } = useWallet()
  const { refetch: refetchBalances } = useBalances()
  const { freeTransactions, refetch: refetchRemainingTransactions } =
    useRemainingTransactions()

  const [txHash, setTxHash] = useState<string | null>(null)
  const [error, setError] = useState<ErrorType>(null)
  const [gasPrice, setGasPrice] = useState<BigNumber | undefined>(undefined)
  const [isSending, setIsSending] = useState(false)

  const totalUsdValue = Number(amount) * Number(token.price)

  const amountBigNumber = getBigNumberAmount(amount, token.decimals)

  const provider = useMemo(
    () =>
      new providers.JsonRpcProvider(
        `${EIP155_CHAINS[token.chain].rpc}${
          userProfile?.borealis_api_token
            ? `/${userProfile.borealis_api_token}`
            : ""
        }`
      ),
    [token.chain, userProfile?.borealis_api_token]
  )

  useEffect(() => {
    ;(async () => {
      const gasPrice = await getGasPrice(token.chain, provider)
      setGasPrice(gasPrice)
    })()
  }, [token.chain, provider])

  const sendTokens = useCallback(async () => {
    let tx
    let txResult

    if (!walletAddress) {
      return
    }

    try {
      setIsSending(true)
      setError(null)
      setTxHash(null)

      let wallet

      try {
        wallet = await getSignerWallet({
          address: walletAddress,
        })
      } catch (error) {
        if (error instanceof UnsecuredDeviceError) {
          return showUnsecuredDeviceAlert()
        }

        if (error instanceof UnauthenticatedDeviceError) {
          return showUnauthenticatedDeviceAlert()
        }

        throw error
      }

      if (!wallet) {
        throw new Error("No wallet found")
      }

      // NOTE: use api key for testing until account based free tx available in infra.
      if (
        !userProfile?.borealis_api_token &&
        token.chain !== "eip155:1313161556"
      ) {
        Alert.alert("Email address not registered on A+.")
        throw new Error("Email address not registered on A+.")
      }

      const [queriedNonce, gasPrice] = await Promise.all([
        provider.getTransactionCount(walletAddress),
        getGasPrice(token.chain, provider),
      ])

      // const nonce = localNonce > queriedNonce ? localNonce : queriedNonce
      const nonce = queriedNonce

      if (token.address === "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE") {
        tx = {
          from: walletAddress,
          to: toAddress,
          data: "",
          value: amountBigNumber,
          gasLimit: BigNumber.from(21000),
          gasPrice,
          nonce,
          type: 0,
          chainId: EIP155_CHAINS[token.chain].chainId,
        }
      } else {
        const erc20Interface = new utils.Interface([
          "function transfer(address recipient, uint amount)",
        ])

        const data = erc20Interface.encodeFunctionData("transfer", [
          toAddress,
          amountBigNumber,
        ])

        tx = {
          from: walletAddress,
          to: token.address,
          data,
          value: BigNumber.from(0),
          gasPrice,
          gasLimit: BigNumber.from(500000),
          nonce,
          type: 0,
          chainId: EIP155_CHAINS[token.chain].chainId,
        }
      }

      txResult = await sendAuroraTransaction({
        tx,
        provider,
        wallet,
      })
    } catch (error: any) {
      setIsSending(false)
      logger.error(error)

      if (error instanceof UnauthenticatedDeviceError) {
        showUnauthenticatedDeviceAlert()

        throw error
      }

      if (error.body?.includes("ERR_INCORRECT_NONCE")) {
        // NOTE: Reset local nonce, the queried nonce will be used next time.
        await saveLatestNonce(walletAddress, token.chain, 0)
      }

      if (error.body?.includes("Gas price too low")) {
        // NOTE: sending tokens is not sponsored by a dApp, so this error should not happen
        // if we check that the user has enough free transactions remaining to make this send,
        // but the free remaining transactions qty might not be exact.
        setError("topUpFreeTx")
      } else {
        setError("unknown")
      }

      throw error
    }

    const { hash, error } = txResult
    let status: SavedTransactionStatus = "pending"

    if (error) {
      setError("unknown")
      status = "failed"
    }

    if (!walletAddress || !token) {
      return
    }

    await saveLatestNonce(walletAddress, token.chain, tx.nonce + 1)
    await saveTransaction({
      hash,
      type: "send",
      status,
      token,
      date: new Date().toISOString(),
      tx,
      amount: amountBigNumber.toString(),
      recipient: toAddress,
    })
    setTxHash(hash)
    await refetchBalances()
    await refetchRemainingTransactions()
  }, [
    provider,
    walletAddress,
    token,
    amountBigNumber,
    toAddress,
    refetchBalances,
    refetchRemainingTransactions,
    getSignerWallet,
    userProfile?.borealis_api_token,
  ])

  const network = EIP155_CHAINS[token.chain]?.name

  if (txHash) {
    const explorerLink = `${EIP155_CHAINS[token.chain].explorer}/tx/${txHash}`

    return (
      <Success
        heading={`You just sent \n${amount} ${token.symbol}`}
        subHeading="It should be with the recipient in a few seconds."
        explorerLink={explorerLink}
        onContinue={() => navigate("HomeTabs")}
      />
    )
  }

  return (
    <ModalScreen>
      <Pressable
        onPress={Keyboard.dismiss}
        accessible={false}
        className="flex-grow"
      >
        <KeyboardAvoidingView
          className="flex-grow"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 20}
        >
          <Container className="flex-grow mb-24">
            <View className="flex-grow">
              <View className="flex-row items-center justify-between">
                {navigationRef.canGoBack() ? (
                  <Pressable
                    onPress={() => navigationRef.goBack()}
                    aria-label="Go back"
                    className="items-center justify-center w-10 h-10 -my-2 -ml-2"
                  >
                    <ArrowLeftSmIcon
                      height={20}
                      width={20}
                      color={COLORS.slate[900]}
                    />
                  </Pressable>
                ) : (
                  <View className="w-8" />
                )}

                <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
                  Confirm transfer
                </Text>

                <View className="w-8" />
              </View>

              <View className="mt-5 overflow-hidden rounded-xl gap-y-1">
                <Pressable
                  onPress={() =>
                    navigate("SendModal", {
                      screen: "ChooseToken",
                      params: { toAddress },
                    })
                  }
                  className="flex-row justify-between px-4 py-3 bg-slate-100"
                >
                  <View className="flex-row items-center gap-x-2.5">
                    <View className="flex-shrink-0 w-10 h-10">
                      <TokenIcon token={token} />
                    </View>
                    <View>
                      <Text className="text-sm leading-none font-sans-medium text-slate-900">
                        {token.name}
                      </Text>
                      <Text className="text-[13px] leading-none font-sans tracking-wide text-slate-500 mt-1">
                        <TokenAmount
                          amount={amountBigNumber}
                          decimals={token.decimals}
                          digits={
                            token.balance.lt(
                              parseUnits("0.0001", token.decimals)
                            )
                              ? 6
                              : token.balance.lt(
                                  parseUnits("1", token.decimals)
                                )
                              ? 4
                              : 2
                          }
                        />{" "}
                        {token.symbol}
                      </Text>
                    </View>
                  </View>
                  {totalUsdValue ? (
                    <View className="flex-row items-center gap-x-3">
                      <Text className="mt-0.5 text-base leading-none font-sans-medium text-slate-9000">
                        ${formatMoney(totalUsdValue)}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>

                <View className="flex-row items-center justify-between max-w-full pr-3 bg-slate-100">
                  <View className="flex-1 flex-row items-center gap-x-2.5 py-3 pl-4">
                    <AvatarIcon2 height={40} width={40} />
                    <Text className="flex-1 text-sm leading-4 font-sans-medium placeholder:text-slate-500 text-slate-900">
                      {midTruncate(toAddress, 16)}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="px-5 mt-5 gap-y-4">
                <View className="flex-row items-center justify-between">
                  <Text className="font-sans text-sm leading-5 text-slate-900">
                    Network
                  </Text>
                  <Text className="font-sans text-sm leading-5 text-right text-slate-500">
                    {network}
                  </Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <Text className="font-sans text-sm leading-5 text-slate-900">
                    Network fee
                  </Text>
                  <Text className="font-sans text-sm leading-5 text-right text-slate-500">
                    {gasPrice === undefined ? null : gasPrice.isZero() ? (
                      <Text className="text-green-600 font-sans-medium">
                        Free
                      </Text>
                    ) : (
                      gasPrice?.toNumber()
                    )}
                  </Text>
                </View>
              </View>
            </View>

            <View className="gap-y-2">
              {error ? (
                <View className="items-center justify-center px-4 py-3 bg-red-100 rounded-xl">
                  <Text className="text-xs leading-4 text-center text-red-900 font-sans-medium">
                    {error === "topUpFreeTx"
                      ? "You are out of free transactions. \n Top up your transactions to continue."
                      : "Transaction failed. Something went wrong."}
                  </Text>
                </View>
              ) : null}
              {network === "Aurora Mainnet" && freeTransactions ? (
                <View className="items-center justify-center px-4 py-3 bg-green-100 rounded-xl">
                  <Text className="text-xs leading-none text-center text-slate-900 font-sans-medium">
                    Enjoy fee-free transactions with Aurora
                  </Text>
                  <Text className="mt-1 font-sans text-xs leading-none text-center text-slate-500">
                    You have{" "}
                    <Text className="text-slate-900">{freeTransactions}</Text>{" "}
                    free transactions remaining this month
                  </Text>
                </View>
              ) : null}
            </View>
          </Container>

          <KeyboardAvoidingBottomView>
            <Container className="flex-row gap-3 p-4 border-t border-slate-200">
              <Button
                onPress={() => navigationRef.goBack()}
                className="flex-1"
                type="outline"
                disabled={isSending}
              >
                Cancel
              </Button>
              <Button
                loading={isSending}
                onPress={sendTokens}
                className="flex-1"
              >
                Confirm
              </Button>
            </Container>
          </KeyboardAvoidingBottomView>
        </KeyboardAvoidingView>
      </Pressable>
    </ModalScreen>
  )
}

export default SendReview

// Ignore warning, not relevant for this screen
// https://reactnavigation.org/docs/troubleshooting/#i-get-the-warning-non-serializable-values-were-found-in-the-navigation-state
LogBox.ignoreLogs([
  "Non-serializable values were found in the navigation state",
])
