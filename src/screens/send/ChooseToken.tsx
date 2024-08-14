import { useCallback, useEffect, useState } from "react"
import {
  Keyboard,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import clsx from "clsx"
import useWallet from "../../hooks/useWallet"
import useBalances from "../../hooks/useBalances"
import SearchInput from "../../components/SearchInput"
import { navigate } from "../../utils/RootNavigation"
import { Token } from "../../types/custom"
import { SendStackParamList } from "../../components/Screens"
import { useAnalytics } from "../../hooks/useAnalytics"
import ModalScreen from "../../components/ModalScreen"
import Container from "../../components/Container"
import TokenRow from "../../components/TokenRow"

type Props = NativeStackScreenProps<SendStackParamList, "ChooseToken">

const ChooseToken = ({ route }: Props) => {
  const { toAddress } = route?.params || {}
  const { walletAddress: address } = useWallet()
  const { balances, balancesLoading, multiChainTokens } = useBalances()
  const [searchValue, setSearchValue] = useState("")
  const analytics = useAnalytics()

  const filteredBalances = balances.filter((token) => {
    const name = token.name.toLowerCase()
    const symbol = token.symbol.toLowerCase()
    const search = searchValue.toLowerCase()

    return name.includes(search) || symbol.includes(search)
  })

  const noTokens = !balancesLoading && filteredBalances.length === 0

  useEffect(() => {
    if (searchValue) {
      analytics.logEvent("search", {
        search_term: searchValue,
        search_type: "token",
      })
    }
  }, [analytics, searchValue])

  const onSelectTokenPress = useCallback(
    (token: Token) => {
      analytics.logEvent("select_content", {
        content_type: "token",
        content_id: token.symbol,
      })

      navigate("SendModal", {
        // screen: "Amount",
        screen: "SendToken",
        params: { token, toAddress },
      })
    },
    [analytics, toAddress]
  )

  if (!address) {
    return null
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <ModalScreen>
        <Container className="mb-5">
          <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Choose token
          </Text>

          <SearchInput
            onChange={setSearchValue}
            value={searchValue}
            placeholder="Search tokens"
            className="mt-3"
          />
        </Container>

        {balancesLoading ? (
          <Container>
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
          </Container>
        ) : noTokens ? (
          // TODO: Add proper empty state design
          <Container className="items-center pt-36">
            <Text className="text-base leading-none text-center text-slate-900 font-sans-medium">
              No tokens found
            </Text>
          </Container>
        ) : (
          <ScrollView alwaysBounceVertical={false}>
            <Container>
              {filteredBalances.map((token, index) => (
                <TokenRow
                  key={token.symbol}
                  token={token}
                  onPress={() => onSelectTokenPress(token)}
                  isFirst={index === 0}
                  isLast={index === balances.length - 1}
                  showNetwork={multiChainTokens[token.symbol]}
                />
              ))}
            </Container>
          </ScrollView>
        )}
      </ModalScreen>
    </TouchableWithoutFeedback>
  )
}

export default ChooseToken
