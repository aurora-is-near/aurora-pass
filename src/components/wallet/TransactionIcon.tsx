import { Image, Text, View } from "react-native"
import clsx from "clsx"
import { SavedTransaction, TokenInfo } from "../../types/custom"
import TokenIcon from "../TokenIcon"

import ArrowDownIcon from "../../icons/ArrowDownIcon"
import ArrowUpIcon from "../../icons/ArrowUpIcon"
import useTheme from "../../hooks/useTheme"
import AppsIcon from "../../icons/AppsIcon"

type TransactionIconProps = {
  transaction: SavedTransaction
  sizeClassName?: string
}

const TransactionIcon = ({
  transaction,
  sizeClassName = "size-10",
}: TransactionIconProps) => {
  const { colors } = useTheme()

  if (transaction.type === "send" || transaction.type === "receive") {
    return (
      <View
        className={clsx(
          "items-center justify-center bg-gray-200 rounded-full overflow-hidden flex-shrink-0",
          sizeClassName
        )}
      >
        <TokenIcon
          token={transaction.token as TokenInfo}
          placeholder={
            transaction.type === "send" ? (
              <ArrowUpIcon color={colors.slate[700]} height={16} width={16} />
            ) : (
              <ArrowDownIcon color={colors.slate[700]} height={16} width={16} />
            )
          }
        />
      </View>
    )
  }

  if (transaction.type === "swap") {
    return (
      <View className={clsx("relative flex-shrink-0", sizeClassName)}>
        <View className="absolute top-0 left-0 items-center justify-center overflow-hidden bg-gray-200 border-2 border-white rounded-full size-2/3">
          <TokenIcon
            token={transaction.fromToken as TokenInfo}
            placeholder={
              <Text className="mt-px text-sm leading-none font-sans-bold text-slate-500">
                {transaction.fromToken?.name.charAt(0)}
              </Text>
            }
          />
        </View>
        <View className="absolute bottom-0 right-0 items-center justify-center overflow-hidden bg-gray-200 border-2 border-white rounded-full size-2/3">
          <TokenIcon
            token={transaction.toToken as TokenInfo}
            placeholder={
              <Text className="mt-px text-sm leading-none font-sans-bold text-slate-500">
                {transaction.toToken?.name.charAt(0)}
              </Text>
            }
          />
        </View>
      </View>
    )
  }

  if (transaction.type === "dapp") {
    return transaction.dappIcon ? (
      <Image
        source={{ uri: transaction.dappIcon }}
        className={clsx("bg-black rounded-xl flex-shrink-0", sizeClassName)}
        style={{
          resizeMode: "contain",
        }}
      />
    ) : (
      <View
        className={clsx(
          "items-center justify-center bg-gray-200 rounded-full overflow-hidden flex-shrink-0",
          sizeClassName
        )}
      >
        <AppsIcon color={colors.slate[500]} height={24} width={24} />
      </View>
    )
  }

  return <View className={clsx("bg-gray-200 rounded-full", sizeClassName)} />
}

export default TransactionIcon
