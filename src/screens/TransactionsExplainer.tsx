import { Image, StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { SafeAreaView } from "react-native-safe-area-context"
import Button from "../components/Button"
import { navigate } from "../utils/RootNavigation"

const TransactionsExplainer = () => (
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
        provides 50 free transactions per month, with the option to purchase
        additional transaction packs that do not expire.
      </Text>
    </View>
    <View style={{ width: "100%" }}>
      <Button onPress={() => navigate("IapProducts")}>
        Buy extra transactions
      </Button>
      <Button
        onPress={() => navigate("Wallet")}
        style={{ marginTop: SIZES.md }}
        type="transparent"
      >
        Close
      </Button>
    </View>
  </SafeAreaView>
)

export default TransactionsExplainer

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: SIZES.xl,
    paddingBottom: SIZES["2xl"],
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
    marginTop: SIZES["2xl"],
  },
  paragraph: {
    ...FONTS.lg,
    textAlign: "center",
    marginTop: SIZES.xl,
    color: COLORS.gray[900],
  },
})
