import { parseUnits } from "ethers/lib/utils"
import { Pressable, Text, View } from "react-native"
import clsx from "clsx"
import { Token } from "../types/custom"
import formatTokenPrice from "../utils/formatTokenPrice"
import TokenAmount from "./TokenAmount"
import TokenIcon from "./TokenIcon"
import { EIP155_CHAINS } from "../utils/EIP155Data"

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
  const Tag = onPress ? Pressable : View

  return (
    <Tag
      onPress={onPress}
      className={clsx("flex-row items-center justify-between pb-2.5", {
        "pt-2.5": !isFirst,
        "border-b border-slate-100": !isLast,
      })}
    >
      <View className="flex-row items-center gap-2.5">
        <View className="items-center justify-center flex-shrink-0 w-10 h-10 overflow-hidden rounded-full bg-slate-200">
          <TokenIcon token={token} />
        </View>
        <View>
          <View className="flex-row items-center gap-x-2.5">
            <Text className="text-sm font-medium leading-4 font-sans-medium text-slate-900">
              {token.symbol}
            </Text>
            {showNetwork && (
              <View className="items-center justify-center h-4 px-1.5 rounded bg-slate-200">
                <Text className="text-[11px] mt-px leading-none text-slate-800">
                  {EIP155_CHAINS[token.chain]?.name}
                </Text>
              </View>
            )}
          </View>
          <Text className="mt-0.5 leading-4 tracking-wide text-[13px] text-slate-500 font-sans">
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
        </View>
      </View>
      <Text className="text-base font-medium leading-none text-right text-slate-900 font-sans-medium">
        {token ? formatTokenPrice(token) : ""}
      </Text>
    </Tag>
  )
}

export default TokenRow
