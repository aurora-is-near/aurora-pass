import { parseUnits } from "ethers/lib/utils"
import { Pressable, Text, View } from "react-native"
import clsx from "clsx"
import { Token } from "../types/custom"
import formatTokenValue from "../utils/formatTokenValue"
import TokenAmount from "./TokenAmount"
import TokenIcon from "./TokenIcon"
import { EIP155_CHAINS } from "../utils/EIP155Data"
import useChartData from "../hooks/useChartData"
import getCoingeckoSymbol from "../utils/getCoingeckoSymbol"
import useTokenPrices from "../hooks/useTokenPrices"
import formatMoney from "../utils/formatMoney"
import ChainIcon from "./ChainIcon"

const TokenRow = ({
  token,
  onPress,
  showNetwork = false,
  isFirst = false,
  isLast = false,
}: {
  token: Token
  onPress?: () => void
  showNetwork?: boolean
  isFirst?: boolean
  isLast?: boolean
}) => {
  const coingeckoSymbol = getCoingeckoSymbol(token.symbol)
  const { change } = useChartData(coingeckoSymbol ?? "")
  const positive = change >= 0
  const tokenPrices = useTokenPrices()
  const last =
    coingeckoSymbol && tokenPrices ? tokenPrices[coingeckoSymbol]?.usd : null

  const Tag = onPress ? Pressable : View

  return (
    <Tag
      onPress={onPress}
      className={clsx("flex-row justify-between items-center pb-2.5", {
        "pt-2.5": !isFirst,
        "border-b border-slate-100": !isLast,
      })}
    >
      <View className="flex-row items-center gap-2.5">
        <View className="relative">
          <View className="items-center justify-center flex-shrink-0 w-10 h-10 overflow-hidden rounded-full bg-slate-200">
            <TokenIcon token={token} />
          </View>
          <View className="absolute -bottom-0.5 -left-0.5 flex-shrink-0 size-[18]">
            <ChainIcon chainId={token.chain} />
          </View>
        </View>
        <View>
          <View className="flex-row gap-x-2">
            <Text className="text-sm leading-4 font-sans-medium text-slate-900">
              {token.symbol}
            </Text>
            {showNetwork && (
              <View className="items-center justify-center h-4 px-1.5 rounded bg-slate-200">
                <Text className="text-[11px] mt-px leading-none text-slate-700 font-sans">
                  {EIP155_CHAINS[token.chain]?.name}
                </Text>
              </View>
            )}
          </View>
          {last ? (
            <View className="gap-x-1.5 flex-row items-end mt-0.5">
              <Text className="font-sans text-sm leading-4 tracking-wide text-slate-500">
                ${formatMoney(last)}
              </Text>
              {!Number.isNaN(change) && (
                <Text
                  className={clsx(
                    "text-xs leading-none font-sans-medium",
                    positive ? "text-green-600" : "text-rose-600"
                  )}
                >
                  {positive ? "+" : ""}
                  {+change.toFixed(2)}%
                </Text>
              )}
            </View>
          ) : null}
        </View>
      </View>
      <View>
        <Text className="text-sm leading-4 text-right font-sans-medium text-slate-900">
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
        </Text>
        {token.price ? (
          <Text className="mt-0.5 leading-4 tracking-wide text-sm text-slate-500 font-sans text-right">
            {token ? formatTokenValue(token) : ""}
          </Text>
        ) : null}
      </View>
    </Tag>
  )
}

export default TokenRow
