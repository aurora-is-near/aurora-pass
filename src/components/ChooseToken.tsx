import { useCallback, useEffect, useState } from "react"
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native"
import { FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import useWallet from "../hooks/useWallet"
import useBalances from "../hooks/useBalances"
import TokenRow from "./TokenRow"
import SearchInput from "./SearchInput"
import { Token } from "../types/custom"
import { useAnalytics } from "../hooks/useAnalytics"
import ModalScreen from "./ModalScreen"

type ChooseTokenProps = {
  onSelectToken: (token: Token) => void
}

export const ChooseToken = ({ onSelectToken }: ChooseTokenProps) => {
  const { walletAddress: address } = useWallet()
  const { balances, multiChainTokens } = useBalances()
  const [searchValue, setSearchValue] = useState("")
  const analytics = useAnalytics()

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

      onSelectToken(token)
    },
    [analytics, onSelectToken]
  )

  if (!address) {
    return null
  }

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
                  showNetwork={multiChainTokens[token.symbol]}
                />
              ))
            ) : (
              <Text style={{ textAlign: "center", paddingVertical: SIZES.lg }}>
                No tokens found.
              </Text>
            )}
          </ScrollView>
        </View>
      </ModalScreen>
    </TouchableWithoutFeedback>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
    width: "100%",
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
    textAlign: "center",
  },
})
