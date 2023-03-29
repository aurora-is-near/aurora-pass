import { useRef, useState } from "react"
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
import { Contract, providers, utils } from "ethers"
import { navigate } from "../../utils/RootNavigation"
import * as Clipboard from "expo-clipboard"

import useWallet, { getSignerWallet } from "../../hooks/useWallet"

import TokenAmount from "../../components/TokenAmount"
import TokenIcon from "../../components/TokenIcon"
import ChevronDownIcon from "../../assets/icons/ChevronDownIcon"
import QRCodeIcon from "../../assets/icons/QRCodeIcon"
import { EIP155_CHAINS, TEIP155Chain } from "../../utils/EIP155Data"
import { getLatestNonce, saveLatestNonce } from "../../utils/localNonces"
import getGasPrice from "../../utils/getGasPrice"
import transactionExecuted from "../../utils/checkTransactionExecuted"
import { saveTransaction } from "../../utils/localTransactions"
import SwipeConfirm from "../../components/SwipeConfirm"
import Success from "../../components/Success"
import Failure from "../../components/Failure"

type Props = NativeStackScreenProps<SendStackParamList, "SendToken">
type ErrorType = "unknown" | "topUpFreeTx" | null

const getBigNumberAmount = (amount: string, decimals: number) => {
  try {
    amount = amount.replace(/,/g, ".")
    return parseUnits(amount, decimals)
  } catch (error) {
    return parseUnits("0", decimals)
  }
}

const SendToken = ({ route }: Props) => {
  const { token, toAddress: initialToAddress } = route.params
  const { walletAddress } = useWallet()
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
      console.log(error)
      Alert.alert("Invalid address")
    }
  }

  const sendTokens = async () => {
    if (!utils.isAddress(toAddress)) {
      Alert.alert("Invalid address")
    }
    const wallet = await getSignerWallet({
      address: walletAddress,
      skipAuth: true,
    })
    if (!wallet) throw new Error("No wallet found")
    const provider = new providers.JsonRpcProvider(
      // NOTE: use api key for testing until account based free tx available in infra.
      // TODO delete AURORA_PLUS_API_KEY.
      `${EIP155_CHAINS[token.chain as TEIP155Chain].rpc}/${
        process.env.AURORA_PLUS_API_KEY
      }`
    )
    const connectedWallet = wallet.connect(provider)
    let nonce
    try {
      const [queriedNonce, localNonce, gasPrice] = await Promise.all([
        provider.getTransactionCount(walletAddress),
        getLatestNonce(walletAddress, token.chain),
        getGasPrice(token.chain, provider),
      ])
      nonce = localNonce > queriedNonce ? localNonce : queriedNonce
      let tx
      if (token.address === "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE") {
        tx = await connectedWallet?.sendTransaction({
          to: toAddress,
          value: amountBigNumber,
          gasPrice,
          nonce,
          type: 0,
          chainId: EIP155_CHAINS[token.chain].chainId,
        })
      } else {
        const erc20 = new Contract(
          token.address,
          ["function transfer(address recipient, uint amount)"],
          connectedWallet
        )
        tx = await erc20.transfer(toAddress, amountBigNumber, {
          gasPrice,
          nonce,
          type: 0,
        })
      }
      await saveLatestNonce(walletAddress, token.chain, nonce + 1)
      await saveTransaction({
        hash: tx.hash,
        type: "send",
        status: "succeded",
        token,
        date: new Date().toISOString(),
        tx,
        amount: amountBigNumber.toString(),
      })
      setTxHash(tx.hash)
    } catch (error: any) {
      console.error(error)
      if (error.message?.includes("Authentication needed")) {
        // FaceId failed to get signer.
        Alert.alert("Authentication failed.")
        throw error
      }
      if (nonce && error.body?.includes("ERR_INCORRECT_NONCE")) {
        // NOTE: Decrement nonce in case it was wrongly bumped,
        // the queried nonce will be used next time.
        await saveLatestNonce(walletAddress, token.chain, nonce - 1)
      }
      if (error.body?.includes("Gas price too low")) {
        // NOTE: sending tokens is not sponsored by a dApp, so this error should happen
        // if we check that the user has enough free transactions remaining to make this send
        // but api might not have synced.
        return setError("topUpFreeTx")
      }

      setError("unknown")

      if (nonce && transactionExecuted(error)) {
        await saveLatestNonce(walletAddress, token.chain, nonce + 1)
      }
    }
  }

  const keyboardVerticalOffset = Platform.OS === "ios" ? 100 : 0

  const network = EIP155_CHAINS[token.chain]?.name

  if (error === "topUpFreeTx") {
    return (
      <Failure
        heading="You are out of free transactions."
        subHeading="Top up your transactions to continue."
        onContinue={() => console.log("TODO: top up screen")}
        onContinueText="Top up transactions"
        onContinueAlt={() => navigate("Wallet")}
        onContinueAltText="Go back to wallet"
      />
    )
  }

  if (error === "unknown") {
    return (
      <Failure
        heading="Transaction failed."
        subHeading="Something went wrong."
        onContinue={() => setError(null)}
        onContinueText="Try again"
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
              marginTop: SIZES.spacing["2xl"],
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
                  color={COLORS.green.auroraDark}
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
                paddingTop: SIZES.spacing.xs,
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
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray.light,
    paddingHorizontal: SIZES.spacing.xl,
    paddingTop: 25,
    marginBottom: 50,
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
    marginBottom: SIZES.spacing.xs,
  },
  inputContainer: {
    position: "relative",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.lg,
    width: "100%",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: SIZES.spacing.lg,
    marginBottom: SIZES.spacing.xl,
  },
  inputLabel: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray.dark,
    marginBottom: SIZES.spacing.xs,
  },
  toInput: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  toInputButtons: {
    position: "absolute",
    top: SIZES.spacing.sm,
    right: SIZES.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
  },
  toInputButton: {
    paddingVertical: SIZES.spacing.sm,
    paddingHorizontal: SIZES.spacing.md,
  },
  pasteButtonText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.green.auroraDark,
  },
  amountInput: {
    flex: 1,
    ...FONTS["3xl"],
    paddingRight: SIZES.spacing.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  tokenSelector: {
    overflow: "hidden",
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.full,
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
    color: COLORS.gray.dark,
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
    borderRadius: SIZES.radius.full,
    overflow: "hidden",
  },
  networkContainer: {
    alignSelf: "center",
    marginTop: SIZES.spacing.xs,
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.xs,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  networkText: {
    ...FONTS.sm,
    color: COLORS.gray.text,
  },
})
