import { useCallback, useEffect, useMemo, useState } from "react"
import { Keyboard, Pressable, ScrollView, Text, View } from "react-native"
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
import useOpenReceiveModal from "../../hooks/useOpenReceiveModal"
import { COLORS } from "../../constants/theme"
import ArrowDownIconSm from "../../icons/ArrowDownIconSm"
import Button from "../../components/Button"

type Props = NativeStackScreenProps<SendStackParamList, "ChooseToken">

const ChooseToken = ({ route }: Props) => {
  const { toAddress } = route?.params || {}
  const { walletAddress: address } = useWallet()
  const { balances, balancesLoading, multiChainTokens } = useBalances()
  const [searchValue, setSearchValue] = useState("")
  const analytics = useAnalytics()
  const openReceiveModal = useOpenReceiveModal()

  const filteredBalances = useMemo(
    () =>
      balances.filter((token) => {
        const name = token.name.toLowerCase()
        const symbol = token.symbol.toLowerCase()
        const search = searchValue.toLowerCase()

        return name.includes(search) || symbol.includes(search)
      }),
    [balances, searchValue]
  )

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
        screen: "SendDetails",
        params: { token, toAddress },
      })
    },
    [analytics, toAddress]
  )

  if (!address) {
    return null
  }

  return (
    <ModalScreen>
      <Pressable
        className="flex-grow"
        onPress={Keyboard.dismiss}
        accessible={false}
      >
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
        ) : searchValue && noTokens ? (
          <Container className="items-center flex-grow pt-24">
            <Text className="text-base leading-5 text-center text-slate-900 font-sans-medium">
              No tokens found
            </Text>
            <Button
              className="mt-3"
              type="outline"
              size="xs"
              onPress={() => setSearchValue("")}
            >
              Clear search
            </Button>
          </Container>
        ) : noTokens ? (
          <Container className="items-center flex-grow pt-24">
            <Text className="text-base leading-5 text-center text-slate-900 font-sans-medium">
              Add tokens to get started
            </Text>
            <Text className="mt-2 font-sans text-sm leading-5 text-center text-slate-500">
              You can add funds by transferring{"\n"} to your wallet address.
            </Text>
            <Pressable
              onPress={() => openReceiveModal()}
              className="items-center justify-center px-16 py-8 mt-6 rounded-xl bg-slate-100"
            >
              <View className="flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-full bg-slate-500">
                <ArrowDownIconSm height={20} width={20} color={COLORS.white} />
              </View>
              <Text className="mt-2 text-sm leading-none text-center text-slate-500 font-sans-medium">
                Receive
              </Text>
            </Pressable>
          </Container>
        ) : (
          <ScrollView alwaysBounceVertical={false} className="flex-1">
            <Container className="flex-1">
              {filteredBalances.map((token, index) => (
                <TokenRow
                  key={token.symbol + token.chain}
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
      </Pressable>
    </ModalScreen>
  )
}

export default ChooseToken
