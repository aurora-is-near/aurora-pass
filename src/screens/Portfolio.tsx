import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import clsx from "clsx"
import { useCallback, useState } from "react"
import Container from "../components/Container"
import { COLORS } from "../constants/theme"
import useBalances from "../hooks/useBalances"
import { navigate } from "../utils/RootNavigation"
import ArrowDownIconSm from "../icons/ArrowDownIconSm"
import TokenRow from "../components/TokenRow"
import useOpenReceiveModal from "../hooks/useOpenReceiveModal"
import formatMoney from "../utils/formatMoney"

const Portfolio = () => {
  const [refreshing, setRefreshing] = useState(false)
  const {
    balancesLoading,
    portfolioValue,
    portfolioValueLoading,
    mergedBalances,
    refetch,
  } = useBalances()
  const openReceiveModal = useOpenReceiveModal()

  const noTokens = !balancesLoading && mergedBalances.length === 0

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }, [refetch])

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-slate-50"
    >
      <Container className="relative pt-2 pb-5 bg-slate-50">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl leading-7 tracking-tighter text-slate-900 font-sans-bold">
            Portfolio
          </Text>

          {!portfolioValueLoading && (
            <Text className="text-2xl leading-7 tracking-tighter text-right font-sans-bold text-slate-500">
              ${formatMoney(portfolioValue)}
            </Text>
          )}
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

      <View
        className="flex-grow bg-white shadow-card rounded-t-xl"
        style={{
          shadowOpacity: 0.1,
          elevation: 20,
        }}
      >
        <View className="flex-grow overflow-hidden bg-white rounded-t-xl">
          <ScrollView
            className="relative z-0 flex-1"
            alwaysBounceVertical={false}
            refreshControl={
              <RefreshControl
                style={{
                  backgroundColor: COLORS.slate[50],
                }}
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={COLORS.slate[300]}
                colors={[COLORS.slate[300]]}
              />
            }
          >
            <View className="flex-1 py-5 bg-white">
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
                            "flex-row items-center justify-between pb-2.5",
                            {
                              "pt-2.5": !isFirst,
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
                    <Text className="mt-2.5 text-sm leading-5 text-center text-slate-500 font-sans">
                      You can add funds by{"\n"} transferring to your wallet
                      address.
                    </Text>
                    <Pressable
                      onPress={() =>
                        openReceiveModal({ screen: "ReceiveAssets" })
                      }
                      className="items-center justify-center w-1/2 mt-6 rounded-xl bg-slate-50 p-11"
                    >
                      <View className="items-center justify-center w-10 h-10 rounded-full bg-slate-500">
                        <ArrowDownIconSm
                          height={20}
                          width={20}
                          color={COLORS.white}
                        />
                      </View>
                      <Text className="mt-2 text-sm leading-none text-slate-500 font-sans-medium">
                        Receive
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <>
                    {mergedBalances.map((token, index) => (
                      <TokenRow
                        key={token.symbol}
                        token={token}
                        onPress={() =>
                          navigate("TokenModal", { token: token.symbol })
                        }
                        isFirst={index === 0}
                        isLast={index === mergedBalances.length - 1}
                      />
                    ))}
                  </>
                )}
              </Container>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  )
}

export default Portfolio
