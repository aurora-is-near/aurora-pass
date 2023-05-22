import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { SafeAreaView } from "react-native-safe-area-context"
import PullTab from "../components/PullTab"
import { useIap } from "../providers/IapProvider"
import { TRANSACTIONS_REMAINING } from "../utils/constants"
import { ScrollView } from "react-native-gesture-handler"

const IapProducts = () => {
  const { iapProducts, purchase } = useIap()

  return (
    <SafeAreaView style={styles.container}>
      <PullTab />
      <ScrollView contentContainerStyle={styles.header}>
        <Text style={styles.titleText}>
          Get more transactions!
        </Text>
        <Text style={styles.descriptionText}>
          You have {TRANSACTIONS_REMAINING} free transactions remaining. Get a
          value pack as a backup to ensure a smooth and uninterrupted experience.
        </Text>
        <View style={styles.products}>
          {iapProducts.map((product) => (
            <TouchableOpacity
              key={product.sku}
              onPress={() => { purchase(product.sku); }}
              style={styles.product}>
              <View style={styles.productLabelContainer}>
                <Text style={styles.productLabel}>{product.label}</Text>
              </View>
              <View style={styles.productMainRow}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>{product.localizedPrice}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default IapProducts

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[100],
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES.xl,
    paddingBottom: 25,
  },
  header: {
    alignItems: "center",
  },
  titleText: {
    ...FONTS["3xl"],
    marginTop: SIZES.md,
    fontWeight: FONTWEIGHTS.semibold,
  },
  descriptionText: {
    ...FONTS.md,
    textAlign: 'center',
    marginTop: SIZES.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[900],
  },
  products: {
    marginTop: SIZES.xl,
    width: "100%"
  },
  product: {
    marginTop: SIZES.xl,
    backgroundColor: COLORS.white,
    width: "100%",
    borderRadius: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.gray[400],
  },
  productMainRow: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
    borderRadius: SIZES.lg,
  },
  productLabelContainer: {
    backgroundColor: COLORS.auroraLight,
    paddingVertical: SIZES.xs,
    paddingHorizontal: SIZES.lg,
    borderTopLeftRadius: SIZES.md,
    borderBottomRightRadius: SIZES.md,
    alignSelf: "flex-start",
  },
  productLabel: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.semibold,
    color: COLORS.green[500],
  },
  productName: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.semibold,
    color: COLORS.auroraDark,
  },
  productPrice: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.semibold,
  },
})
