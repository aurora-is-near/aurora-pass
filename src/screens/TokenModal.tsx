import { Pressable, ScrollView, Text, View } from "react-native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { parseUnits } from "ethers/lib/utils"
import * as Linking from "expo-linking"
import { LineChart } from "react-native-gifted-charts"
import Animated from "react-native-reanimated"
import clsx from "clsx"
import { useMemo } from "react"
import ModalScreen from "../components/ModalScreen"
import { RootStackParamList } from "../components/Screens"
import TokenIcon from "../components/TokenIcon"
import Container from "../components/Container"
import TokenAmount from "../components/TokenAmount"
import formatTokenValue from "../utils/formatTokenValue"
import { midTruncate } from "../utils/helpers"
import ExternalLinkIcon from "../icons/ExternalLinkIcon"
import { COLORS } from "../constants/theme"
import ArrowUpRightIconSm from "../icons/ArrowUpRightIconSm"
import ArrowDownIconSm from "../icons/ArrowDownIconSm"
import useChartData from "../hooks/useChartData"
import usePulseAnimation from "../hooks/usePulseAnimation"
import ArrowDownRightIconSm from "../icons/ArrowDownRightIconSm"
import useTransactionHistory from "../hooks/useTransactionHistory"
import TransactionListLoader from "../components/wallet/TransactionListLoader"
import useOpenSendModal from "../hooks/useOpenSendModal"
import useOpenReceiveModal from "../hooks/useOpenReceiveModal"
import getCoingeckoSymbol from "../utils/getCoingeckoSymbol"
import formatMoney from "../utils/formatMoney"
import LatestTransactions from "./LatestTransactions"
import { EIP155_CHAINS } from "../utils/EIP155Data"
import ChainIcon from "../components/ChainIcon"

const TokenModal = (
  params: NativeStackScreenProps<RootStackParamList, "TokenModal">
) => {
  const openSendModal = useOpenSendModal()
  const { transactions, isLoading: transactionsLoading } =
    useTransactionHistory()
  const openReceiveModal = useOpenReceiveModal()

  const token = params?.route?.params?.token
  const chain = EIP155_CHAINS[token?.chain]

  const tokenTransactions = useMemo(() => {
    const result = []

    // eslint-disable-next-line no-restricted-syntax
    for (const transaction of transactions) {
      if (result.length >= 4) {
        break
      }
      if (
        ["send", "receive"].includes(transaction.type) &&
        transaction.token?.address.toLowerCase() ===
          token?.address?.toLowerCase()
      ) {
        result.push(transaction)
      }
    }

    return result
  }, [transactions, token?.address])

  const coingeckoSymbol = getCoingeckoSymbol(token?.symbol)
  const coingeckoUrl = coingeckoSymbol
    ? `https://coingecko.com/en/coins/${coingeckoSymbol}`
    : undefined

  const {
    chartData,
    high,
    low,
    change,
    isLoading: chartLoading,
    isError: chartError,
  } = useChartData(coingeckoSymbol ?? "")

  const chartMaxValue = high * 1.005
  const chartMinValue = low * 0.995
  const positive = change >= 0

  const animatedStyles = usePulseAnimation(chartLoading)

  return (
    <ModalScreen className="!pt-10">
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerClassName="justify-between flex-grow"
      >
        <Container className="flex-1 pb-4 gap-y-3">
          <View className="items-center">
            <View className="h-[72] w-[72] flex-shrink-0 overflow-hidden bg-slate-100 items-center justify-center rounded-full">
              {token && <TokenIcon token={token} />}
            </View>
            <Text className="mt-3 text-2xl leading-7 tracking-tighter text-slate-900 font-sans-bold">
              {token && (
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
                />
              )}{" "}
              {token?.symbol}
            </Text>
            <Text className="mt-1 text-base leading-none text-slate-500 font-sans-medium">
              {token ? formatTokenValue(token) : ""}
            </Text>
          </View>

          <View className="mt-5 gap-y-3">
            {token?.price ? (
              <View
                className="p-4 bg-white border shadow-light rounded-xl border-slate-100"
                style={{
                  elevation: 10,
                }}
              >
                <View className="flex-row items-end justify-between">
                  <View>
                    <Text className="text-sm leading-none text-slate-500 font-sans-medium">
                      {token?.symbol} price
                    </Text>
                    <Text className="mt-1 text-2xl leading-7 tracking-tighter font-sans-bold text-slate-900">
                      ${formatMoney(token.price)}
                    </Text>
                  </View>
                  {!Number.isNaN(change) && (
                    <View className="items-end">
                      <Text className="font-sans text-sm leading-none text-slate-500">
                        24h change
                      </Text>
                      <View className="justify-center mt-1 h-7">
                        <View
                          className={clsx(
                            "flex-row items-center gap-x-0.5 px-1.5 py-[5] rounded-full",
                            positive ? "bg-green-600" : "bg-red-600"
                          )}
                        >
                          {positive ? (
                            <ArrowUpRightIconSm
                              height={14}
                              width={14}
                              color={COLORS.white}
                            />
                          ) : (
                            <ArrowDownRightIconSm
                              height={14}
                              width={14}
                              color={COLORS.white}
                            />
                          )}
                          <Text className="mt-px text-xs leading-none text-white font-sans-bold">
                            {positive ? "+" : ""}
                            {+change.toFixed(2)}%
                          </Text>
                        </View>
                      </View>
                    </View>
                  )}
                </View>

                <View className="h-[113] mt-2.5 relative">
                  {chartLoading ? (
                    <Animated.View
                      style={animatedStyles}
                      className="w-full h-full bg-gray-200 rounded"
                    />
                  ) : chartError ? (
                    <View className="items-center justify-center w-full h-full bg-gray-100 rounded">
                      <Text className="font-sans text-sm leading-none text-slate-700">
                        Error loading chart
                      </Text>
                    </View>
                  ) : chartData.length > 0 ? (
                    <LineChart
                      height={113}
                      areaChart
                      curved
                      data={chartData}
                      yAxisExtraHeight={0}
                      maxValue={chartMaxValue - chartMinValue}
                      yAxisOffset={chartMinValue}
                      hideDataPoints
                      adjustToWidth
                      color1={COLORS.green[500]}
                      startFillColor1="#4CD964"
                      endFillColor1="#4CD964"
                      startOpacity={0.32}
                      endOpacity={0}
                      initialSpacing={0}
                      noOfSections={1}
                      yAxisLabelWidth={0}
                      hideAxesAndRules
                      showScrollIndicator
                      scrollToEnd
                      disableScroll
                      scrollAnimation={false}
                    />
                  ) : null}
                </View>
              </View>
            ) : null}

            {transactionsLoading ? (
              <View
                className="bg-white border shadow-light rounded-xl border-slate-100"
                style={{
                  elevation: 10,
                }}
              >
                <TransactionListLoader />
              </View>
            ) : tokenTransactions.length ? (
              <LatestTransactions transactions={tokenTransactions} />
            ) : null}

            <View className="gap-y-1">
              <View className="flex-row items-center justify-between p-4 rounded-xl bg-slate-100 gap-x-4">
                <Text className="text-sm leading-none font-sans-medium text-slate-500">
                  Address
                </Text>
                <Pressable
                  onPress={() =>
                    Linking.openURL(
                      `https://explorer.aurora.dev/token/${token?.address}`
                    )
                  }
                  className="flex-row items-center gap-x-1.5"
                >
                  <Text className="text-sm leading-none text-green-600 underline font-sans-medium">
                    {midTruncate(token?.address)}
                  </Text>
                  <ExternalLinkIcon
                    height={16}
                    width={16}
                    color={COLORS.green[600]}
                  />
                </Pressable>
              </View>

              {chain ? (
                <View className="flex-row items-center justify-between p-4 rounded-xl bg-slate-100 gap-x-4">
                  <Text className="text-sm leading-none font-sans-medium text-slate-500">
                    Chain
                  </Text>
                  <View className="flex-row items-center gap-x-1.5">
                    <View className="flex-shrink-0 size-5">
                      <ChainIcon chainId={chain.chainId} />
                    </View>
                    <Text className="text-sm text-slate-900 font-sans-medium">
                      {chain.name}
                    </Text>
                  </View>
                </View>
              ) : null}

              {coingeckoUrl ? (
                <View className="flex-row items-center justify-between p-4 rounded-xl bg-slate-100 gap-x-4">
                  <Text className="text-sm leading-none font-sans-medium text-slate-500">
                    Read more
                  </Text>
                  <Pressable
                    onPress={() => Linking.openURL(coingeckoUrl)}
                    className="flex-row items-center gap-x-1.5"
                  >
                    <Text className="text-sm leading-none text-green-600 underline font-sans-medium">
                      CoinGecko
                    </Text>
                    <ExternalLinkIcon
                      height={16}
                      width={16}
                      color={COLORS.green[600]}
                    />
                  </Pressable>
                </View>
              ) : null}
            </View>
          </View>
        </Container>
      </ScrollView>

      <Container className="flex-row items-center justify-center py-4 mx-auto bg-white border-t gap-x-4 border-slate-200">
        <Pressable
          onPress={() =>
            openSendModal({
              screen: "SendDetails",
              params: {
                token,
              },
            })
          }
          className="flex-row items-center justify-center px-2.5 rounded-full h-11 border-[1.5px] gap-2.5 min-w-[140px] border-slate-300"
        >
          <ArrowUpRightIconSm
            height={24}
            width={24}
            color={COLORS.slate[900]}
          />
          <Text className="text-base leading-6 text-slate-900 font-sans-medium">
            Send
          </Text>
        </Pressable>
        <Pressable
          onPress={() => openReceiveModal()}
          className="flex-row items-center justify-center px-2.5 rounded-full h-11 border-[1.5px] gap-2.5 min-w-[140px] border-slate-300"
        >
          <ArrowDownIconSm height={24} width={24} color={COLORS.slate[900]} />
          <Text className="text-base leading-6 text-slate-900 font-sans-medium">
            Receive
          </Text>
        </Pressable>
      </Container>
    </ModalScreen>
  )
}

export default TokenModal
