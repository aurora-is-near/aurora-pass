import { useState } from "react"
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
import PlusIcon from "../../assets/icons/PlusIcon"
import { navigate } from "../../utils/RootNavigation"
import { Token } from "../../types/custom"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { SendStackParamList } from "../../components/Screens"
import PullTab from "../../components/PullTab"

type Props = NativeStackScreenProps<SendStackParamList, "ChooseToken">

const ChooseToken = ({ route }: Props) => {
  const { toAddress } = route?.params || {}

  const { walletAddress: address } = useWallet()
  const { balances } = useBalances()
  const [searchValue, setSearchValue] = useState("")

  if (!address) return null

  const filteredBalances = balances.filter((token) => {
    const name = token.name.toLowerCase()
    const symbol = token.symbol.toLowerCase()
    const search = searchValue.toLowerCase()

    return name.includes(search) || symbol.includes(search)
  })

  const selectToken = (token: Token) =>
    navigate("SendModal", { screen: "SendToken", params: { token, toAddress } })

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <PullTab />
        <Text style={styles.heading}>Choose token</Text>

        <SearchInput onChangeText={setSearchValue} value={searchValue} />

        <ScrollView
          alwaysBounceVertical={false}
          style={{
            flexGrow: 0,
            marginVertical: SIZES.spacing.lg,
          }}
        >
          {filteredBalances.length > 0 ? (
            filteredBalances.map((token, index) => (
              <TokenRow
                key={index}
                token={token}
                onPress={() => selectToken(token)}
              />
            ))
          ) : (
            <Text
              style={{ textAlign: "center", paddingVertical: SIZES.spacing.lg }}
            >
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
    </TouchableWithoutFeedback>
  )
}

export default ChooseToken

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
    backgroundColor: COLORS.gray.light,
    paddingHorizontal: SIZES.spacing.xl,
    paddingTop: 25,
    paddingBottom: 50,
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
    marginBottom: SIZES.spacing.xs,
  },
  customButton: {
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.lg,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    padding: SIZES.spacing.lg,
  },
  customButtonText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    marginLeft: SIZES.spacing.sm,
  },
})
