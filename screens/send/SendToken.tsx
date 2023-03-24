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
} from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { SendStackParamList } from "../../components/Screens"
import { parseUnits } from "ethers/lib/utils"
import { utils } from "ethers"
import { navigate } from "../../utils/RootNavigation"
import * as Clipboard from "expo-clipboard"

import useWallet from "../../hooks/useWallet"
import useBalances from "../../hooks/useBalances"

import TokenAmount from "../../components/TokenAmount"
import TokenIcon from "../../components/TokenIcon"
import Button from "../../components/Button"
import ChevronDownIcon from "../../assets/icons/ChevronDownIcon"
import ArrowUpIcon from "../../assets/icons/ArrowUpIcon"
import QRCodeIcon from "../../assets/icons/QRCodeIcon"

type Props = NativeStackScreenProps<SendStackParamList, "SendToken">

const SendToken = ({ route }: Props) => {
  const { token, toAddress: initialToAddress } = route.params

  const { walletAddress: address } = useWallet()
  const { balances } = useBalances()

  const [amount, setAmount] = useState("")
  const [toAddress, setToAddress] = useState(initialToAddress || "")
  const toInputRef = useRef<TextInput>(null)
  const focusInput = () => toInputRef.current && toInputRef.current.focus()

  const tokenBalance = balances.find(
    (t) => t.address === token.address
  )?.balance

  const amountBigNumber = parseUnits(amount ? amount : "0", token.decimals)
  const isValid =
    toAddress && !amountBigNumber.isZero() && amountBigNumber.lte(tokenBalance)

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

    console.log("send")
  }

  const keyboardVerticalOffset = Platform.OS === "ios" ? 100 : 0

  if (!address || !token) return null

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      <View style={{ width: "100%" }}>
        <Text style={styles.heading}>Send assets</Text>

        <Pressable
          onPress={focusInput}
          style={{ ...styles.inputContainer, marginTop: SIZES.spacing["2xl"] }}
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
              onChangeText={(value) => setAmount(value.replace(/[^\d.,]/g, ""))}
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
              <View style={{ height: 26, width: 26 }}>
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

      <Button
        disabled={!isValid}
        onPress={sendTokens}
        icon={
          <ArrowUpIcon color={COLORS.white} style={{ height: 14, width: 14 }} />
        }
      >
        Send
      </Button>
    </KeyboardAvoidingView>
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
})
