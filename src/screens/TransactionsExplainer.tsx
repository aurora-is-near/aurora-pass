import { Image, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import { navigate } from "../utils/RootNavigation"
import { useIap } from "../providers/IapProvider"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../utils/constants"

const TransactionsExplainer = () => {
  const { iapProducts } = useIap()

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ alignItems: "center" }}>
        <Image
          source={require("../images/TransactionsExplainer.png")}
          style={{
            height: 200,
            width: 200,
            resizeMode: "contain",
          }}
        />
        <Text style={styles.heading}>Transactions</Text>
        <Text style={styles.paragraph}>
          Each blockchain operation cost one transaction credit. Aurora Pass
          provides {NUMBER_OF_FREE_TRANSACTIONS} free transactions per month,
          with the option to purchase additional transaction packs that do not
          expire.
        </Text>
      </View>
      <View style={{ width: "100%" }}>
        {!!iapProducts.length && (
          <Button onPress={() => navigate("IapProducts")}>
            Buy extra transactions
          </Button>
        )}
        <Button
          onPress={() => navigate("HomeTabs")}
          style={{ marginTop: SIZES.md }}
          type="transparent"
        >
          Close
        </Button>
      </View>
    </SafeAreaView>
  )
}

export default TransactionsExplainer

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: SIZES["2xl"],
    paddingHorizontal: SIZES.xl,
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES["2xl"],
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    marginTop: SIZES.xl,
    textAlign: "center",
  },
})
