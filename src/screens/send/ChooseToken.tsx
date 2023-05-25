import { useCallback, useEffect, useState } from "react"
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  Pressable,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import useWallet from "../../hooks/useWallet"
import useBalances from "../../hooks/useBalances"
import TokenRow from "../../components/TokenRow"
import SearchInput from "../../components/SearchInput"
import PlusIcon from "../../icons/PlusIcon"
import { navigate } from "../../utils/RootNavigation"
import { Token } from "../../types/custom"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { SendStackParamList } from "../../components/Screens"
import PullTab from "../../components/PullTab"
import { useAnalytics } from "../../hooks/useAnalytics"
import ModalScreen from "../../components/ModalScreen"

type Props = NativeStackScreenProps<SendStackParamList, "ChooseToken">

const ChooseToken = ({ route }: Props) => {
  const { toAddress } = route?.params || {}

  const { walletAddress: address } = useWallet()
  const { balances } = useBalances()
  const [searchValue, setSearchValue] = useState("")
  const analytics = useAnalytics()

  if (!address) return null

  const filteredBalances = balances.filter((token) => {
    const name = token.name.toLowerCase()
    const symbol = token.symbol.toLowerCase()
    const search = searchValue.toLowerCase()

    return name.includes(search) || symbol.includes(search)
  })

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
        screen: "SendToken",
        params: { token, toAddress },
      })
    },
    [analytics]
  )

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <ModalScreen>
        <View style={styles.container}>
          <Text style={styles.heading}>Choose token</Text>

          <SearchInput onChangeText={setSearchValue} value={searchValue} />

          <ScrollView
            alwaysBounceVertical={false}
            style={{
              flexGrow: 0,
              marginVertical: SIZES.lg,
            }}
          >
            {filteredBalances.length > 0 ? (
              filteredBalances.map((token, index) => (
                <TokenRow
                  key={index}
                  token={token}
                  onPress={() => onSelectTokenPress(token)}
                />
              ))
            ) : (
              <Text style={{ textAlign: "center", paddingVertical: SIZES.lg }}>
                No tokens found.
              </Text>
            )}
          </ScrollView>

          <Pressable
            style={styles.customButton}
            onPress={() => navigate("SendModal", { screen: "CustomToken" })}
          >
            <PlusIcon
              color={COLORS.black}
              style={{
                height: 14,
                width: 14,
              }}
            />
            <Text style={styles.customButtonText}>Add custom token</Text>
          </Pressable>
        </View>
      </ModalScreen>
    </TouchableWithoutFeedback>
  )
}

export default ChooseToken

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
    width: '100%',
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
    marginBottom: SIZES.xs,
  },
  customButton: {
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.lg,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    padding: SIZES.lg,
  },
  customButtonText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    marginLeft: SIZES.sm,
  },
})
