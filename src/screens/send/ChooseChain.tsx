import { Pressable, ScrollView, Text, View } from "react-native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import clsx from "clsx"
import { useCallback } from "react"
import ModalScreen from "../../components/ModalScreen"
import Container from "../../components/Container"
import { SendStackParamList } from "../../types/navigation"
import useBalances from "../../hooks/useBalances"
import { EIP155_CHAINS } from "../../utils/EIP155Data"
import ChainIcon from "../../components/ChainIcon"
import { navigate, navigationRef } from "../../utils/RootNavigation"
import ArrowLeftSmIcon from "../../icons/ArrowLeftSmIcon"
import useTheme from "../../hooks/useTheme"
import { useAnalytics } from "../../hooks/useAnalytics"

type Props = NativeStackScreenProps<SendStackParamList, "ChooseChain">

const ChooseChain = ({ route }: Props) => {
  const { colors } = useTheme()
  const { token, toAddress } = route?.params || {}
  const { balances } = useBalances()
  const analytics = useAnalytics()

  const filteredBalances = balances.filter((t) => t.symbol === token?.symbol)
  const chainIds = filteredBalances.map((t) => t.chain)
  const chains = chainIds.map((chainId) => EIP155_CHAINS[chainId])

  const onSelectTokenPress = useCallback(
    (chainId: number) => {
      const selectedToken = balances.find(
        (t) => t.symbol === token?.symbol && t.chain === `eip155:${chainId}`
      )

      if (!selectedToken) {
        return
      }

      analytics.logEvent("select_content", {
        content_type: "token",
        content_id: selectedToken.symbol,
      })

      navigate("SendModal", {
        screen: "SendDetails",
        params: { token: selectedToken, toAddress },
      })
    },
    [balances, token, toAddress, analytics]
  )

  if (!token) {
    return null
  }

  return (
    <ModalScreen>
      <Container className="mb-5">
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
                color={colors.slate[900]}
              />
            </Pressable>
          ) : (
            <View className="w-8" />
          )}

          <Text className="text-sm text-center font-sans-medium text-slate-900">
            Select network
          </Text>

          <View className="w-8" />
        </View>
      </Container>

      <ScrollView alwaysBounceVertical={false} className="flex-1">
        <Container className="flex-1">
          {chains.map((chain, index) => {
            const isLast = index === chains.length - 1

            return (
              <Pressable
                key={chain.chainId}
                onPress={() => onSelectTokenPress(chain.chainId)}
                className={clsx(
                  "flex-row items-center gap-x-2.5 py-2.5",
                  !isLast && "border-b border-slate-100"
                )}
              >
                <View className="flex-shrink-0 size-11">
                  <ChainIcon chainId={chain.chainId} />
                </View>
                <Text className="text-sm font-sans-medium text-slate-900">
                  {chain.name}
                </Text>
              </Pressable>
            )
          })}
        </Container>
      </ScrollView>
    </ModalScreen>
  )
}

export default ChooseChain
