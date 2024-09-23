import { useCallback, useEffect, useMemo, useRef, useState } from "react"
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
import { BigNumber, providers, utils } from "ethers"
import * as Clipboard from "expo-clipboard"
import { useFocusEffect } from "@react-navigation/native"
import clsx from "clsx"
import { Controller, useForm } from "react-hook-form"
import { navigate, navigationRef } from "../../utils/RootNavigation"
import { SendStackParamList } from "../../components/Screens"
import { COLORS } from "../../constants/theme"

import TokenAmount from "../../components/TokenAmount"
import TokenIcon from "../../components/TokenIcon"
import { EIP155_CHAINS } from "../../utils/EIP155Data"
import { toError } from "../../utils/errors"
import { logger } from "../../logger"
import ModalScreen from "../../components/ModalScreen"
import KeyboardAvoidingBottomView from "../KeyboardAvoidingBottomView"
import Container from "../../components/Container"
import Button from "../../components/Button"
import formatTokenValue from "../../utils/formatTokenValue"
import ChevronRightIcon from "../../icons/ChevronRightIcon"
import ScanIconSm from "../../icons/ScanIconSm"
import AvatarIcon2 from "../../icons/AvatarIcon2"
import PasteIcon from "../../icons/PasteIcon"
import ArrowLeftSmIcon from "../../icons/ArrowLeftSmIcon"
import useWallet from "../../hooks/useWallet"
import getBigNumberAmount from "../../utils/getBigNumberAmount"
import { useUserProfile } from "../../hooks/useUserProfile"
import getGasPrice from "../../utils/getGasPrice"
import { midTruncate } from "../../utils/helpers"
import ChainIcon from "../../components/ChainIcon"
import useBalances from "../../hooks/useBalances"
import ChevronDownIconSm from "../../icons/ChevronDownIconSm"

type Props = NativeStackScreenProps<SendStackParamList, "SendDetails">

type FormData = {
  amount: string
  toAddress: string
}

const SendDetails = ({ route }: Props) => {
  const { token, toAddress: initialToAddress } = route.params
  const { walletAddress } = useWallet()
  const { userProfile } = useUserProfile()
  const { multiChainTokens } = useBalances()
  const [loading, setLoading] = useState(false)
  const [isAddressFocused, setIsAddressFocused] = useState(false)

  const isMultiChain = multiChainTokens.some((t) => t === token.symbol)

  // NOTE: gasLimit and gasPrice are needed to calculate the max amount when the nativeCurrency is being transferred.
  const [gasPrice, setGasPrice] = useState<BigNumber | undefined>(undefined)
  const [gasLimit, setGasLimit] = useState<BigNumber | undefined>(undefined)
  const [queriedNonce, setQueriedNonce] = useState<number | undefined>(
    undefined
  )
  const chain = EIP155_CHAINS[token.chain]
  const provider = useMemo(
    () =>
      new providers.JsonRpcProvider(
        `${chain.rpc}${
          userProfile?.borealis_api_token
            ? `/${userProfile.borealis_api_token}`
            : ""
        }`
      ),
    [chain, userProfile?.borealis_api_token]
  )

  const toInputRef = useRef<TextInput>(null)
  const focusInput = () => toInputRef.current?.focus()

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>()

  const amount = watch("amount")
  const toAddress = watch("toAddress")
  const validToAddress = utils.isAddress(toAddress)
  const hasValues = amount && validToAddress
  const truncatedToAddress = midTruncate(toAddress, 16)

  useEffect(() => {
    ;(async () => {
      if (!walletAddress) {
        return
      }
      setLoading(true)
      const [queriedNonce, gasPrice] = await Promise.all([
        provider.getTransactionCount(walletAddress),
        getGasPrice(token.chain, provider),
      ])
      setGasPrice(gasPrice)
      setQueriedNonce(queriedNonce)
      setLoading(false)
    })()
  }, [walletAddress, token.chain, provider])

  const tx = useMemo(() => {
    if (!walletAddress || !amount || !utils.isAddress(toAddress)) {
      return
    }
    if (token.address === "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE") {
      return {
        from: walletAddress,
        to: toAddress,
        data: "",
        value: getBigNumberAmount(amount, token.decimals),
        type: 0,
        chainId: EIP155_CHAINS[token.chain].chainId,
      }
    } else {
      const erc20Interface = new utils.Interface([
        "function transfer(address recipient, uint amount)",
      ])

      const data = erc20Interface.encodeFunctionData("transfer", [
        toAddress,
        getBigNumberAmount(amount, token.decimals),
      ])

      return {
        from: walletAddress,
        to: token.address,
        data,
        value: BigNumber.from(0),
        type: 0,
        chainId: EIP155_CHAINS[token.chain].chainId,
      }
    }
  }, [amount, toAddress, token, walletAddress])

  useEffect(() => {
    ;(async () => {
      if (!tx || gasLimit) {
        return
      }
      setLoading(true)
      const gas = await provider.estimateGas(tx)
      setGasLimit(gas)
      setLoading(false)
    })()
  }, [tx, gasLimit, provider])

  const ready = tx && gasLimit && gasPrice && queriedNonce

  const handleNextPress = handleSubmit(async ({ amount, toAddress }) => {
    if (!ready) {
      return
    }
    navigate("SendModal", {
      screen: "SendReview",
      params: {
        amount,
        token,
        toAddress,
        tx: { ...tx, gasLimit, gasPrice, nonce: queriedNonce },
      },
    })
  })

  useFocusEffect(
    useCallback(() => {
      if (initialToAddress && !toAddress) {
        setValue("toAddress", initialToAddress)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialToAddress])
  )

  const pasteToAddress = async () => {
    try {
      const pastedAddress = await Clipboard.getStringAsync()

      if (!utils.isAddress(pastedAddress)) {
        throw "Invalid address"
      }

      setValue("toAddress", pastedAddress)
    } catch (error) {
      logger.log(toError(error).message)
      Alert.alert("Invalid address")
    }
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

              {chain ? (
                <Pressable
                  onPress={() =>
                    isMultiChain
                      ? navigate("SendModal", {
                          screen: "ChooseChain",
                          params: { token, toAddress },
                        })
                      : undefined
                  }
                  className="flex-row items-center gap-x-1 justify-center p-1.5"
                >
                  <View className="flex-shrink-0 size-[22]">
                    <ChainIcon chainId={chain.chainId} />
                  </View>
                  <Text className="text-sm text-center font-sans-medium text-slate-900">
                    {chain.name}
                  </Text>
                  {isMultiChain && (
                    <ChevronDownIconSm
                      color={COLORS.slate[500]}
                      height={14}
                      width={14}
                    />
                  )}
                </Pressable>
              ) : null}

              <View className="w-8" />
            </View>

            <View className="items-center justify-center flex-1 px-4 mt-12">
              <View className="relative flex-row items-center justify-center w-full">
                <Pressable
                  onPress={() => {
                    if (
                      token.address !==
                        "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" ||
                      !gasPrice ||
                      !gasLimit
                    ) {
                      // NOTE: when transfering the native currency optimistally assume the fee will be 0
                      // and set the token balance. After toAddress is added and gasLimit and gasPrice are available
                      // the max amount becomes amountMinusFee.
                      setValue(
                        "amount",
                        utils.formatUnits(token.balance, token.decimals)
                      )
                    } else {
                      const amountMinusFee = token.balance.sub(
                        gasLimit.mul(gasPrice)
                      )
                      setValue(
                        "amount",
                        utils.formatUnits(
                          amountMinusFee.isNegative() ? 0 : amountMinusFee,
                          token.decimals
                        )
                      )
                    }
                  }}
                  className="flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-full bg-slate-100"
                >
                  <Text className="text-xs tracking-wide uppercase font-sans-bold text-slate-900">
                    Max
                  </Text>
                </Pressable>

                <View className="items-center justify-center flex-1">
                  <Controller
                    control={control}
                    name="amount"
                    rules={{
                      required: true,
                      validate: {
                        positive: (value) => {
                          value = value.replace(",", ".")
                          const bigNumAmount = utils.parseUnits(
                            value,
                            token.decimals
                          )
                          return bigNumAmount.gt(0) || "Enter a valid amount"
                        },
                        lessThanBalance: (value) => {
                          value = value.replace(",", ".")
                          const bigNumAmount = utils.parseUnits(
                            value,
                            token.decimals
                          )
                          const availableBalance =
                            gasPrice &&
                            gasLimit &&
                            token.address ===
                              "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE"
                              ? token.balance.sub(gasLimit.mul(gasPrice))
                              : token.balance
                          return (
                            bigNumAmount.lte(availableBalance) ||
                            "Insufficient balance"
                          )
                        },
                      },
                    }}
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        autoFocus
                        keyboardType="numeric"
                        textAlign="center"
                        placeholder="0"
                        onBlur={onBlur}
                        onChangeText={(value) => {
                          if (value === ".") {
                            onChange("0.")
                          } else if (value === ",") {
                            onChange("0,")
                          } else {
                            onChange(value.replace(/[^\d.,]/g, ""))
                          }
                        }}
                        value={value}
                        className={clsx(
                          "w-full leading-10 tracking-tighter font-sans-bold px-2 h-10",
                          {
                            "text-4xl": !amount || amount?.length <= 10,
                            "text-3xl":
                              amount?.length > 10 && amount?.length < 16,
                            "text-2xl": amount?.length >= 16,
                          }
                        )}
                      />
                    )}
                  />

                  <Text className="mt-1 text-sm leading-none text-center uppercase font-sans-medium text-slate-500">
                    {token.symbol}
                  </Text>
                </View>

                <View className="flex-shrink-0 w-10" />

                {errors?.amount?.message ? (
                  <Text className="absolute text-sm text-center text-red-500 -bottom-8 font-sans-medium">
                    {errors.amount.message}
                  </Text>
                ) : null}
              </View>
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
                            : token.balance.lt(parseUnits("1", token.decimals))
                            ? 4
                            : 2
                        }
                      />{" "}
                      {token.symbol}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center gap-x-3">
                  <Text className="mt-0.5 text-base leading-none font-sans-medium text-slate-900">
                    {formatTokenValue(token)}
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
                  <AvatarIcon2
                    height={40}
                    width={40}
                    grayscale={!validToAddress || !!errors.toAddress}
                  />
                  <View className="relative justify-center flex-1">
                    <Controller
                      control={control}
                      name="toAddress"
                      rules={{
                        required: true,
                        validate: {
                          valid: (value) =>
                            utils.isAddress(value) || "Enter a valid address",
                        },
                      }}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                          ref={toInputRef}
                          multiline
                          autoCapitalize="none"
                          placeholder="Receiver address"
                          onBlur={() => {
                            onBlur()
                            setIsAddressFocused(false)
                          }}
                          onFocus={() => setIsAddressFocused(true)}
                          onChangeText={onChange}
                          value={value}
                          className="relative z-0 text-sm leading-4 font-sans-medium placeholder:text-slate-500 text-slate-900"
                        />
                      )}
                    />
                    {!isAddressFocused && truncatedToAddress ? (
                      <View className="absolute z-10 justify-center w-full h-full bg-slate-100">
                        <Text className="text-sm leading-4 font-sans-medium text-slate-900">
                          {truncatedToAddress}
                        </Text>
                      </View>
                    ) : null}
                  </View>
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
                    onPress={() =>
                      navigate("SendModal", {
                        screen: "ReadAddress",
                        params: { token },
                      })
                    }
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

            {errors?.toAddress?.message ? (
              <Text className="mt-2 text-sm text-center text-red-500 font-sans-medium">
                {errors.toAddress.message}
              </Text>
            ) : null}
          </Container>

          <KeyboardAvoidingBottomView>
            <Container className="gap-3 p-4 border-t border-slate-200">
              <Button
                onPress={handleNextPress}
                type={hasValues ? "primary" : "secondary"}
                disabled={!ready}
                loading={Boolean(hasValues && loading)}
              >
                {hasValues ? "Next" : "Enter amount and address"}
              </Button>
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
