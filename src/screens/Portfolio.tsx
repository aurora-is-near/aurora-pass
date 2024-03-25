import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { parseUnits } from "ethers/lib/utils"
import clsx from "clsx"
import { useCallback, useEffect, useState } from "react"
import Container from "../components/Container"
import { COLORS } from "../constants/theme"
import useBalances from "../hooks/useBalances"
import TokenIcon from "../components/TokenIcon"
import TokenAmount from "../components/TokenAmount"
import formatTokenPrice from "../utils/formatTokenPrice"
import { navigate } from "../utils/RootNavigation"
import ArrowDownIconSm from "../icons/ArrowDownIconSm"

const Portfolio = () => {
  const [refreshing, setRefreshing] = useState(false)
  const { balancesLoading, mergedBalances, refetch } = useBalances()

  const noTokens = !balancesLoading && mergedBalances.length === 0

  useEffect(() => {
    if (refreshing) {
      const timeout = setTimeout(() => setRefreshing(false), 500)
      return () => clearTimeout(timeout)
    }
  }, [refreshing])

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    refetch()
  }, [refetch])

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-slate-50"
    >
      <ScrollView
        className="flex-1 bg-white"
        alwaysBounceVertical={false}
        stickyHeaderIndices={[0]}
        refreshControl={
          <RefreshControl
            style={{ backgroundColor: COLORS.slate[100] }}
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.slate[300]}
            colors={[COLORS.slate[300]]}
          />
        }
      >
        <Container className="pt-2 pb-9 bg-slate-50">
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl leading-7 tracking-tighter text-slate-900 font-sans-bold">
              Portfolio
            </Text>
          </View>

          {/* <View className="mt-3 flex-row gap-2.5">
            <Pressable className="flex-row items-center justify-between flex-1 py-2 pl-4 pr-2 rounded-full bg-slate-900">
              <Text className="text-sm leading-none text-slate-50 font-sans-medium">
                Tokens
              </Text>
              <View className="rounded-full bg-slate-600 py-1 px-1.5">
                <Text className="text-xs leading-none text-slate-50 font-sans-medium">
                  $1234
                </Text>
              </View>
            </Pressable>

            <Pressable className="flex-row items-center justify-between flex-1 py-2 pl-4 pr-2 rounded-full bg-slate-200">
              <Text className="text-sm leading-none text-slate-900 font-sans-medium">
                NFTs
              </Text>
              <View className="rounded-full bg-slate-300 py-1 px-1.5">
                <Text className="text-xs leading-none text-slate-900 font-sans-medium">
                  6
                </Text>
              </View>
            </Pressable>
          </View> */}
        </Container>

        <View className="relative z-10 flex-1 -mt-4">
          <View className="h-5 bg-white rounded-t-xl shadow-card" />
          <View className="flex-1 pb-5 bg-white">
            <Container>
              {balancesLoading ? (
                <>
                  {[...Array(5)].map((_, index) => {
                    const isFirst = index === 0
                    const isLast = index === 4

                    return (
                      <View
                        key={index}
                        className={clsx(
                          "flex-row items-center justify-between",
                          isFirst ? "pb-2.5" : "py-2.5",
                          {
                            "border-b border-slate-100": !isLast,
                          }
                        )}
                      >
                        <View className="flex-row items-center gap-2.5">
                          <View className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100" />
                          <View>
                            <View className="h-3.5 w-14 bg-gray-100 rounded-full" />
                            <View className="w-10 h-3.5 mt-1.5 bg-gray-100 rounded-full" />
                          </View>
                        </View>
                        <View className="h-4 bg-gray-100 rounded-full w-14" />
                      </View>
                    )
                  })}
                </>
              ) : noTokens ? (
                <View className="items-center pt-36">
                  <Text className="text-base leading-none text-center text-slate-900 font-sans-medium">
                    Add tokens to get started
                  </Text>
                  <Text className="mt-2.5 text-sm leading-5 text-center text-slate-500">
                    You can add funds by{"\n"} transferring to your wallet
                    ddress.
                  </Text>
                  <Pressable
                    onPress={() => navigate("ReceiveModal")}
                    className="items-center justify-center w-1/2 mt-6 rounded-xl bg-slate-50 p-11"
                  >
                    <View className="items-center justify-center w-10 h-10 rounded-full bg-slate-500">
                      <ArrowDownIconSm
                        height={20}
                        width={20}
                        color={COLORS.white}
                      />
                    </View>
                    <Text className="mt-2 text-sm leading-none text-slate-500">
                      Receive
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  {mergedBalances.map((token, index) => {
                    const isFirst = index === 0
                    const isLast = index === mergedBalances.length - 1

                    return (
                      <Pressable
                        key={token.symbol}
                        onPress={() =>
                          navigate("TokenModal", { token: token.symbol })
                        }
                        className={clsx(
                          "flex-row items-center justify-between",
                          isFirst ? "pb-2.5" : "py-2.5",
                          {
                            "border-b border-slate-100": !isLast,
                          }
                        )}
                      >
                        <View className="flex-row items-center gap-2.5">
                          <View className="items-center justify-center flex-shrink-0 w-10 h-10 overflow-hidden rounded-full bg-slate-100">
                            <TokenIcon token={token} />
                          </View>
                          <View>
                            <Text className="text-sm font-medium leading-none text-slate-900">
                              {token.symbol}
                            </Text>
                            <Text className="mt-1 leading-4 tracking-wide text-[13px] text-slate-500">
                              <TokenAmount
                                amount={token.balance}
                                decimals={token.decimals}
                                digits={
                                  token.balance.lt(
                                    parseUnits("0.0001", token.decimals)
                                  )
                                    ? 6
                                    : undefined
                                }
                              />
                            </Text>
                          </View>
                        </View>
                        <Text className="text-base font-medium leading-none text-slate-900">
                          {token ? formatTokenPrice(token) : ""}
                        </Text>
                      </Pressable>
                    )
                  })}
                </>
              )}
            </Container>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default Portfolio
