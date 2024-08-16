import { useCallback, useRef, useState } from "react"
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  LogBox,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { parseUnits } from "ethers/lib/utils"
import { ethers, utils } from "ethers"
import * as Clipboard from "expo-clipboard"
import { useFocusEffect } from "@react-navigation/native"
import clsx from "clsx"
import { navigate, navigationRef } from "../../utils/RootNavigation"
import { SendStackParamList } from "../../components/Screens"
import { COLORS } from "../../constants/theme"

import TokenAmount from "../../components/TokenAmount"
import TokenIcon from "../../components/TokenIcon"
import { EIP155_CHAINS } from "../../utils/EIP155Data"
import getBigNumberAmount from "../../utils/getBigNumberAmount"
import { toError } from "../../utils/errors"
import { logger } from "../../logger"
import ModalScreen from "../../components/ModalScreen"
import KeyboardAvoidingBottomView from "../KeyboardAvoidingBottomView"
import Container from "../../components/Container"
import ButtonNew from "../../components/ButtonNew"
import formatTokenPrice from "../../utils/formatTokenPrice"
import ChevronRightIcon from "../../icons/ChevronRightIcon"
import ScanIconSm from "../../icons/ScanIconSm"
import AvatarIcon2 from "../../icons/AvatarIcon2"
import PasteIcon from "../../icons/PasteIcon"
import ArrowLeftSmIcon from "../../icons/ArrowLeftSmIcon"

type Props = NativeStackScreenProps<SendStackParamList, "SendDetails">

const SendDetails = ({ route }: Props) => {
  const { token, toAddress: initialToAddress } = route.params
  const [amount, setAmount] = useState("")

  const [toAddress, setToAddress] = useState("")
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

  const network = EIP155_CHAINS[token.chain]?.name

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
          <Container className="flex-1 mb-24">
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
                Send
              </Text>

              <View className="w-8" />
            </View>

            {network && (
              <View className="items-center mx-auto justify-center py-1.5 px-2 rounded bg-slate-200 mt-2">
                <Text className="font-sans text-xs leading-none text-slate-900">
                  {network}
                </Text>
              </View>
            )}

            <View className="flex-row items-center justify-center flex-1 w-full px-4 mt-12">
              <Pressable
                onPress={() =>
                  setAmount(
                    ethers.utils.formatUnits(token.balance, token.decimals)
                  )
                }
                className="flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-full bg-slate-100"
              >
                <Text className="text-xs tracking-wide uppercase font-sans-bold text-slate-900">
                  Max
                </Text>
              </Pressable>

              <View className="items-center justify-center flex-1">
                <TextInput
                  keyboardType="numeric"
                  textAlign="center"
                  className={clsx(
                    "w-full leading-10 tracking-tighter font-sans-bold px-2",
                    {
                      "text-4xl": amount.length <= 10,
                      "text-3xl": amount.length > 10 && amount.length < 16,
                      "text-2xl": amount.length >= 16,
                    }
                  )}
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
                  placeholder="0"
                />
                <Text className="mt-1 text-sm leading-none text-center uppercase font-sans-medium text-slate-500">
                  {token.symbol}
                </Text>
              </View>

              <View className="flex-shrink-0 w-10" />
            </View>

            <View className="mt-16 overflow-hidden rounded-xl gap-y-1">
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
                        amount={token.balance}
                        decimals={token.decimals}
                        digits={
                          token.balance.lt(parseUnits("0.0001", token.decimals))
                            ? 6
                            : undefined
                        }
                      />{" "}
                      {token.symbol}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center gap-x-3">
                  <Text className="mt-0.5 text-base leading-none font-sans-medium text-slate-900">
                    {formatTokenPrice(token)}
                  </Text>
                  <ChevronRightIcon
                    height={18}
                    width={18}
                    color={COLORS.slate[500]}
                  />
                </View>
              </Pressable>

              <View className="flex-row items-center justify-between max-w-full pr-3 bg-slate-100">
                <Pressable
                  onPress={focusInput}
                  className="flex-1 flex-row items-center gap-x-2.5 py-3 pl-4"
                >
                  <AvatarIcon2 height={40} width={40} grayscale={!isValid} />
                  <TextInput
                    multiline
                    autoCapitalize="none"
                    onChangeText={setToAddress}
                    value={toAddress}
                    ref={toInputRef}
                    placeholder="Receiver address"
                    className="flex-1 text-sm leading-4 font-sans-medium placeholder:text-slate-500 text-slate-900"
                  />
                </Pressable>
                <View className="flex-row items-center">
                  <Pressable
                    onPress={pasteToAddress}
                    className="items-center justify-center flex-shrink-0 h-10 w-9"
                  >
                    <PasteIcon
                      height={24}
                      width={24}
                      color={COLORS.slate[500]}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setToAddress("")
                      navigate("SendModal", {
                        screen: "ReadAddress",
                        params: { token },
                      })
                    }}
                    className="items-center justify-center flex-shrink-0 h-10 w-9"
                  >
                    <ScanIconSm
                      height={24}
                      width={24}
                      color={COLORS.slate[700]}
                    />
                  </Pressable>
                </View>
              </View>
            </View>
          </Container>

          <KeyboardAvoidingBottomView>
            <Container className="gap-3 p-4 border-t border-slate-200">
              <ButtonNew
                disabled={!isValid}
                onPress={() =>
                  navigate("SendModal", {
                    screen: "SendReview",
                    params: { amount, token, toAddress },
                  })
                }
                type={isValid ? "primary" : "secondary"}
              >
                {isValid ? "Next" : "Enter amount and address"}
              </ButtonNew>
            </Container>
          </KeyboardAvoidingBottomView>
        </KeyboardAvoidingView>
      </Pressable>
    </ModalScreen>
  )
}

export default SendDetails

// Ignore warning, not relevant for this screen
// https://reactnavigation.org/docs/troubleshooting/#i-get-the-warning-non-serializable-values-were-found-in-the-navigation-state
LogBox.ignoreLogs([
  "Non-serializable values were found in the navigation state",
])
