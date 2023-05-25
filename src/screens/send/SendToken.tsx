import { useCallback, useRef, useState } from "react"
import {
  View,
  StyleSheet,
  Text,
  Pressable,
  TextInput,
  Alert,
  LogBox,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { SendStackParamList } from "../../components/Screens"
import { parseUnits } from "ethers/lib/utils"
import { BigNumber, providers, utils } from "ethers"
import { navigate } from "../../utils/RootNavigation"
import * as Clipboard from "expo-clipboard"

import useWallet from "../../hooks/useWallet"

import TokenAmount from "../../components/TokenAmount"
import TokenIcon from "../../components/TokenIcon"
import ChevronDownIcon from "../../icons/ChevronDownIcon"
import QRCodeIcon from "../../icons/QRCodeIcon"
import { EIP155_CHAINS, TEIP155Chain } from "../../utils/EIP155Data"
import { getLatestNonce, saveLatestNonce } from "../../utils/localNonces"
import getGasPrice from "../../utils/getGasPrice"
import { saveTransaction } from "../../utils/localTransactions"
import SwipeConfirm from "../../components/SwipeConfirm"
import Success from "../../components/Success"
import Failure from "../../components/Failure"
import getBigNumberAmount from "../../utils/getBigNumberAmount"
import PullTab from "../../components/PullTab"
import sendAuroraTransaction from "../../utils/sendAuroraTransaction"
import useBalances from "../../hooks/useBalances"
import { useUserProfile } from "../../hooks/useUserProfile"
import { toError } from "../../utils/errors"
import { logger } from "../../logger"
import ModalScreen from "../../components/ModalScreen"

type Props = NativeStackScreenProps<SendStackParamList, "SendToken">
type ErrorType = "unknown" | "topUpFreeTx" | null

const SendToken = ({ route }: Props) => {
  const { token, toAddress: initialToAddress } = route.params
  const { userProfile } = useUserProfile()
  const { walletAddress, getSignerWallet } = useWallet()
  const { refetch } = useBalances()
  const [amount, setAmount] = useState("")
  const [toAddress, setToAddress] = useState(initialToAddress || "")
  const [txHash, setTxHash] = useState<string | null>(null)
  const [error, setError] = useState<ErrorType>(null)
  const toInputRef = useRef<TextInput>(null)
  const focusInput = () => toInputRef.current && toInputRef.current.focus()

  if (!walletAddress || !token) return null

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
      if (!utils.isAddress(pastedAddress)) throw "Invalid address."
      setToAddress(pastedAddress)
    } catch (error) {
      logger.log(toError(error).message)
      Alert.alert("Invalid address")
    }
  }

  const sendTokens = useCallback(async () => {
    let tx
    let txResult
    try {
      const wallet = await getSignerWallet({
        address: walletAddress,
        skipAuth: true,
      })
      if (!wallet) throw new Error("No wallet found")
      // NOTE: use api key for testing until account based free tx available in infra.
      if (
        !userProfile?.borealis_api_token &&
        token.chain !== "eip155:1313161556"
      ) {
        Alert.alert("Email address not registered on A+.")
        throw new Error("Email address not registered on A+.")
      }
      const provider = new providers.JsonRpcProvider(
        `${EIP155_CHAINS[token.chain as TEIP155Chain].rpc}${
          userProfile?.borealis_api_token
            ? `/${userProfile.borealis_api_token}`
            : ""
        }`
      )
      const [queriedNonce, localNonce, gasPrice] = await Promise.all([
        provider.getTransactionCount(walletAddress),
        getLatestNonce(walletAddress, token.chain),
        getGasPrice(token.chain, provider),
      ])
      const nonce = localNonce > queriedNonce ? localNonce : queriedNonce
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
      if (error.message?.includes("Authentication needed")) {
        // FaceId failed to get signer.
        Alert.alert("Authentication failed.")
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
    let status = "succeded"
    if (error) {
      setError("unknown")
      status = "failed"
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
  }, [walletAddress, token, amountBigNumber, toAddress, userProfile, refetch])

  const keyboardVerticalOffset = Platform.OS === "ios" ? 100 : 0

  const network = EIP155_CHAINS[token.chain]?.name

  if (error === "topUpFreeTx") {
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
        onContinue={() => navigate("Wallet")}
      />
    )
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior="padding"
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <ModalScreen>
          <View style={{ width: "100%" }}>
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
                multiline={true}
                autoCapitalize="none"
                onChangeText={setToAddress}
                value={toAddress}
                style={styles.toInput}
                ref={toInputRef}
              />
              <View style={styles.toInputButtons}>
                <Pressable style={styles.toInputButton} onPress={pasteToAddress}>
                  <Text style={styles.pasteButtonText}>Paste</Text>
                </Pressable>
                <Pressable
                  style={styles.toInputButton}
                  onPress={() =>
                    navigate("SendModal", {
                      screen: "ReadAddress",
                      params: { token },
                    })
                  }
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
        </ModalScreen>
      </KeyboardAvoidingView>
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
  container: {
    flex: 1,
    position: "relative",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: SIZES.xl,
    paddingTop: 25,
    marginBottom: SIZES["4xl"],
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
    marginBottom: SIZES.xs,
  },
  inputContainer: {
    position: "relative",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    width: "100%",
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    marginBottom: SIZES.xl,
  },
  inputLabel: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[900],
    marginBottom: SIZES.xs,
  },
  toInput: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  toInputButtons: {
    position: "absolute",
    top: SIZES.sm,
    right: SIZES.sm,
    flexDirection: "row",
    alignItems: "center",
  },
  toInputButton: {
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
  },
  pasteButtonText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.auroraDark,
  },
  amountInput: {
    flex: 1,
    ...FONTS["3xl"],
    paddingRight: SIZES.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  tokenSelector: {
    overflow: "hidden",
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.full,
    padding: 3,
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  tokenSelectorText: {
    ...FONTS.sm,
    marginLeft: 6,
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
    color: COLORS.gray[900],
  },
  explorerLinkIcon: {
    marginTop: 4,
    marginLeft: 5,
    height: 9,
    width: 9,
  },
  iconContainer: {
    height: 26,
    width: 26,
    borderRadius: SIZES.full,
    overflow: "hidden",
  },
  networkContainer: {
    alignSelf: "center",
    marginTop: SIZES.xs,
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.xs,
    paddingVertical: SIZES.xs,
    paddingHorizontal: 6,
  },
  networkText: {
    ...FONTS.sm,
    color: COLORS.gray[900],
  },
})
