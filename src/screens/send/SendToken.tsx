import { useCallback, useRef, useState } from "react"
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  LogBox,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { parseUnits } from "ethers/lib/utils"
import { BigNumber, providers, utils } from "ethers"
import * as Clipboard from "expo-clipboard"
import { useFocusEffect } from "@react-navigation/native"
import { navigate } from "../../utils/RootNavigation"
import { SendStackParamList } from "../../components/Screens"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"

import useWallet from "../../hooks/useWallet"

import TokenAmount from "../../components/TokenAmount"
import TokenIcon from "../../components/TokenIcon"
import ChevronDownIcon from "../../icons/ChevronDownIcon"
import QRCodeIcon from "../../icons/QRCodeIcon"
import { EIP155_CHAINS } from "../../utils/EIP155Data"
import { saveLatestNonce } from "../../utils/localNonces"
import getGasPrice from "../../utils/getGasPrice"
import { saveTransaction } from "../../utils/localTransactions"
import SwipeConfirm from "../../components/SwipeConfirm"
import Success from "../../components/Success"
import Failure from "../../components/Failure"
import getBigNumberAmount from "../../utils/getBigNumberAmount"
import sendAuroraTransaction from "../../utils/sendAuroraTransaction"
import useBalances from "../../hooks/useBalances"
import { useUserProfile } from "../../hooks/useUserProfile"
import { toError } from "../../utils/errors"
import { logger } from "../../logger"
import ModalScreen from "../../components/ModalScreen"
import { UnauthenticatedDeviceError, UnsecuredDeviceError } from "../../errors"
import {
  showUnauthenticatedDeviceAlert,
  showUnsecuredDeviceAlert,
} from "../../utils/alerts"
import { SavedTransactionStatus } from "../../types/custom"

type Props = NativeStackScreenProps<SendStackParamList, "SendToken">
type ErrorType = "unknown" | "topUpFreeTx" | null

const SendToken = ({ route }: Props) => {
  const { token, toAddress: initialToAddress } = route.params
  const { userProfile } = useUserProfile()
  const { walletAddress, getSignerWallet } = useWallet()
  const { refetch } = useBalances()
  const [amount, setAmount] = useState("")
  const [toAddress, setToAddress] = useState("")
  const [txHash, setTxHash] = useState<string | null>(null)
  const [error, setError] = useState<ErrorType>(null)
  const toInputRef = useRef<TextInput>(null)
  const focusInput = () => toInputRef.current?.focus()

  useFocusEffect(
    useCallback(() => {
      if (initialToAddress && !toAddress) {
        setToAddress(initialToAddress)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialToAddress, setToAddress])
  )

  const amountBigNumber = getBigNumberAmount(amount, token.decimals)
  const isValid =
    toAddress &&
    // TODO uncomment (allow sending to the same address for testing)
    // toAddress.toLowerCase() !== walletAddress.toLowerCase() &&
    !amountBigNumber.isZero() &&
    amountBigNumber.lte(token.balance)

  const pasteToAddress = async () => {
    try {
      const pastedAddress = await Clipboard.getStringAsync()

      if (!utils.isAddress(pastedAddress)) {
        throw "Invalid address."
      }

      setToAddress(pastedAddress)
    } catch (error) {
      logger.log(toError(error).message)
      Alert.alert("Invalid address")
    }
  }

  const sendTokens = useCallback(async () => {
    let tx
    let txResult

    if (!walletAddress) {
      return
    }

    try {
      let wallet

      try {
        wallet = await getSignerWallet({
          address: walletAddress,
        })
      } catch (error) {
        if (error instanceof UnsecuredDeviceError) {
          showUnsecuredDeviceAlert()

          return
        }

        if (error instanceof UnauthenticatedDeviceError) {
          showUnauthenticatedDeviceAlert()

          return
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

      const provider = new providers.JsonRpcProvider(
        `${EIP155_CHAINS[token.chain].rpc}${
          userProfile?.borealis_api_token
            ? `/${userProfile.borealis_api_token}`
            : ""
        }`
      )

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
    await refetch()
  }, [
    walletAddress,
    token,
    amountBigNumber,
    toAddress,
    refetch,
    getSignerWallet,
    userProfile?.borealis_api_token,
  ])

  const network = EIP155_CHAINS[token.chain]?.name

  if (error === "topUpFreeTx") {
    return (
      <Failure
        heading="You are out of free transactions."
        subHeading="Top up your transactions to continue."
        onContinue={() => logger.log("TODO: top up screen")}
        onContinueText="Top up transactions"
        onContinueAlt={() => navigate("HomeTabs")}
        onContinueAltText="Go back to wallet"
      />
    )
  }

  if (error === "unknown") {
    const explorerLink = txHash
      ? `${EIP155_CHAINS[token.chain].explorer}/tx/${txHash}`
      : undefined

    return (
      <Failure
        heading="Transaction failed."
        subHeading="Something went wrong."
        onContinue={() => {
          setError(null)
          setTxHash(null)
        }}
        onContinueText="Try again"
        explorerLink={explorerLink}
      />
    )
  }

  if (txHash) {
    const explorerLink = `${EIP155_CHAINS[token.chain].explorer}/tx/${txHash}`

    return (
      <Success
        heading={`You just sent \n${amount} ${token.symbol}`}
        subHeading="It should be with the recipient in about 3 seconds."
        explorerLink={explorerLink}
        onContinue={() => navigate("HomeTabs")}
      />
    )
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <ModalScreen>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 20}
        >
          <View style={{ width: "100%", flex: 1 }}>
            <Text style={styles.heading}>Send assets</Text>

            {network && (
              <View style={styles.networkContainer}>
                <Text style={styles.networkText}>{network}</Text>
              </View>
            )}

            <Pressable
              onPress={focusInput}
              style={{
                ...styles.inputContainer,
                marginTop: SIZES["2xl"],
              }}
            >
              <Text style={styles.inputLabel}>Send to</Text>
              <TextInput
                multiline
                autoCapitalize="none"
                onChangeText={setToAddress}
                value={toAddress}
                style={styles.toInput}
                ref={toInputRef}
              />
              <View style={styles.toInputButtons}>
                <Pressable
                  style={styles.toInputButton}
                  onPress={pasteToAddress}
                >
                  <Text style={styles.pasteButtonText}>Paste</Text>
                </Pressable>
                <Pressable
                  style={styles.toInputButton}
                  onPress={() => {
                    setToAddress("")
                    navigate("SendModal", {
                      screen: "ReadAddress",
                      params: { token },
                    })
                  }}
                >
                  <QRCodeIcon
                    style={{ height: 16, width: 16 }}
                    color={COLORS.auroraDark}
                  />
                </Pressable>
              </View>
            </Pressable>

            <View style={styles.inputContainer}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text style={styles.inputLabel}>Amount</Text>
                <Text style={styles.inputLabel}>
                  Balance:{" "}
                  <Text>
                    <TokenAmount
                      amount={token.balance}
                      decimals={token.decimals}
                      digits={
                        token.balance.lt(parseUnits("0.0001", token.decimals))
                          ? 6
                          : undefined
                      }
                    />
                  </Text>
                </Text>
              </View>
              <View
                style={{
                  paddingTop: SIZES.xs,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <TextInput
                  keyboardType="numeric"
                  style={styles.amountInput}
                  onChangeText={(value) => {
                    if (value === ".") {
                      setAmount("0.")
                    } else if (value === ",") {
                      setAmount("0,")
                    } else {
                      setAmount(value.replace(/[^\d.,]/g, ""))
                    }
                  }}
                  value={amount}
                />
                <Pressable
                  style={styles.tokenSelector}
                  onPress={() =>
                    navigate("SendModal", {
                      screen: "ChooseToken",
                      params: { toAddress },
                    })
                  }
                >
                  <View style={styles.iconContainer}>
                    <TokenIcon token={token} />
                  </View>
                  <Text style={styles.tokenSelectorText}>{token.symbol}</Text>
                  <ChevronDownIcon
                    color={COLORS.black}
                    style={{
                      height: 8,
                      width: 8,
                      marginLeft: 4,
                      marginRight: 6,
                    }}
                  />
                </Pressable>
              </View>
            </View>
          </View>

          <SwipeConfirm
            disabled={!isValid}
            prompt="Slide to send"
            onComplete={sendTokens}
          />
        </KeyboardAvoidingView>
      </ModalScreen>
    </TouchableWithoutFeedback>
  )
}

export default SendToken

// Ignore warning, not relevant for this screen
// https://reactnavigation.org/docs/troubleshooting/#i-get-the-warning-non-serializable-values-were-found-in-the-navigation-state
LogBox.ignoreLogs([
  "Non-serializable values were found in the navigation state",
])

const styles = StyleSheet.create({
  amountInput: {
    flex: 1,
    ...FONTS["3xl"],
    color: COLORS.black,
    fontWeight: FONTWEIGHTS.normal,
    paddingRight: SIZES.md,
  },
  container: {
    flex: 1,
    width: "100%",
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
    textAlign: "center",
  },
  iconContainer: {
    borderRadius: SIZES.full,
    height: 26,
    overflow: "hidden",
    width: 26,
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    marginBottom: SIZES.xl,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    position: "relative",
    width: "100%",
  },
  inputLabel: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
  },
  networkContainer: {
    alignSelf: "center",
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.xs,
    marginTop: SIZES.xs,
    paddingHorizontal: 6,
    paddingVertical: SIZES.xs,
  },
  networkText: {
    ...FONTS.sm,
    color: COLORS.gray[900],
  },
  pasteButtonText: {
    ...FONTS.md,
    color: COLORS.auroraDark,
    fontWeight: FONTWEIGHTS.normal,
  },
  toInput: {
    ...FONTS.lg,
    color: COLORS.black,
    fontWeight: FONTWEIGHTS.normal,
  },
  toInputButton: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
  },
  toInputButtons: {
    alignItems: "center",
    flexDirection: "row",
    position: "absolute",
    right: SIZES.sm,
    top: SIZES.sm,
  },
  tokenSelector: {
    alignItems: "center",
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.full,
    flexDirection: "row",
    flexShrink: 0,
    justifyContent: "center",
    overflow: "hidden",
    padding: 3,
  },
  tokenSelectorText: {
    ...FONTS.sm,
    marginLeft: 6,
  },
})
