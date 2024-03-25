import { Text, View } from "react-native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { parseUnits } from "ethers/lib/utils"
import ModalScreen from "../components/ModalScreen"
import useBalances from "../hooks/useBalances"
import { RootStackParamList } from "../components/Screens"
import TokenIcon from "../components/TokenIcon"
import Container from "../components/Container"
import TokenAmount from "../components/TokenAmount"
import formatTokenPrice from "../utils/formatTokenPrice"

const TokenModal = (
  params: NativeStackScreenProps<RootStackParamList, "TokenModal">
) => {
  const { mergedBalances } = useBalances()
  const tokenSymbol = params?.route?.params?.token
  const token = mergedBalances.find((token) => token.symbol === tokenSymbol)

  return (
    <ModalScreen className="pt-12">
      <View className="justify-between flex-1">
        <Container className="justify-between flex-1">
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
                      : undefined
                  }
                />
              )}{" "}
              {token?.symbol}
            </Text>
            <Text className="mt-1 text-base leading-none text-slate-500 font-sans-medium">
              {token ? formatTokenPrice(token) : ""}
            </Text>
          </View>
        </Container>
      </View>
    </ModalScreen>
  )
}

export default TokenModal
