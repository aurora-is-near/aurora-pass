import { useMemo } from "react"
import { Pressable, Text, View } from "react-native"
import clsx from "clsx"
import useTheme from "../../hooks/useTheme"
import useBalances from "../../hooks/useBalances"
import TokenIcon from "../TokenIcon"
import { navigate } from "../../utils/RootNavigation"
import ChevronRightIconSm from "../../icons/ChevronRightIconSm"
import formatMoney from "../../utils/formatMoney"
import ArrowDownIconSm from "../../icons/ArrowDownIconSm"
import useOpenReceiveModal from "../../hooks/useOpenReceiveModal"

const Tokens = () => {
  const { colors } = useTheme()
  const { balancesLoading, mergedBalances, portfolioValue } = useBalances()
  const openReceiveModal = useOpenReceiveModal()

  const firstTwoTokens = useMemo(
    () => mergedBalances.slice(0, 2),
    [mergedBalances]
  )

  return (
    <View
      className="px-4 pb-4 bg-white rounded-xl shadow-light"
      style={{
        elevation: 10,
      }}
    >
      <View className="flex-row items-center justify-between pt-1.5 pb-1">
        <Pressable
          onPress={() => navigate("HomeTabs", { screen: "Portfolio" })}
          className="flex-row gap-x-0.5 py-2.5 pr-2.5"
        >
          <Text className="text-sm leading-none text-slate-500 font-sans-medium">
            Total assets
          </Text>
          <ChevronRightIconSm
            height={14}
            width={14}
            color={colors.slate[500]}
          />
        </Pressable>
      </View>
      <View>
        {balancesLoading ? (
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="flex-row">
                {[0, 1].map((index) => (
                  <View
                    key={index}
                    className={clsx(
                      "relative items-center justify-center w-10 h-10 overflow-hidden border-2 border-white rounded-full bg-gray-100",
                      index === 0 ? "z-10" : "-ml-7"
                    )}
                  />
                ))}
              </View>
              <View className="bg-gray-100 w-11 h-[14] rounded-full ml-2.5" />
            </View>
            <View className="bg-gray-100 w-9 h-[14] rounded-full ml-2.5" />
          </View>
        ) : mergedBalances.length === 0 ? (
          <Pressable
            onPress={() => openReceiveModal()}
            className="items-center justify-center py-8 rounded-xl bg-slate-100"
          >
            <View className="flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-full bg-slate-500">
              <ArrowDownIconSm height={20} width={20} color={colors.white} />
            </View>
            <Text className="mt-2 text-sm leading-none text-center text-slate-500 font-sans-medium">
              Receive
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => navigate("HomeTabs", { screen: "Portfolio" })}
            className="flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="flex-row">
                {firstTwoTokens.map((token, index) => (
                  <View
                    key={token.symbol}
                    className={clsx(
                      "relative items-center justify-center w-10 h-10 overflow-hidden border-2 border-white rounded-full bg-gray-100",
                      index === 0 ? "z-10" : "-ml-7"
                    )}
                  >
                    <TokenIcon token={token} />
                  </View>
                ))}
              </View>
              <Text className="text-slate-900 ml-2.5 text-sm leading-none font-sans-medium">
                Tokens
              </Text>
            </View>
            <Text className="text-slate-900 ml-2.5 text-sm leading-none font-sans-medium">
              ${formatMoney(portfolioValue)}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

export default Tokens
