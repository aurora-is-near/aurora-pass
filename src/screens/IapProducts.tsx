import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { lastDayOfMonth } from "date-fns"
import Animated from "react-native-reanimated"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { useIap } from "../providers/IapProvider"
import ModalScreen from "../components/ModalScreen"
import { useRemainingTransactions } from "../hooks/useRemainingTransactions"
import Spinner from "../components/Spinner"
import { useFadeInStyle } from "../hooks/useFadeInStyle"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../utils/constants"

const getNextResetDate = (freeTransactionsLastReset: string) => {
  const now = new Date()
  const lastResetDate = new Date(freeTransactionsLastReset)
  const lastResetDay = lastResetDate.getDate()
  const lastResetMonth = lastResetDate.getMonth() + 1
  const lastDayOfCurrentMonth = lastDayOfMonth(now).getDate()

  const currentMonth = now.getMonth() + 1
  const currentDay = now.getDate()

  const nextResetDay =
    lastResetDay <= lastDayOfCurrentMonth ? lastResetDay : lastDayOfCurrentMonth
  const nextResetMonth =
    lastResetDay < currentDay ? currentMonth + 1 : currentMonth
  const nextResetYear =
    lastResetMonth === 12
      ? lastResetDate.getFullYear() + 1
      : lastResetDate.getFullYear()

  return `${nextResetDay}/${nextResetMonth}/${nextResetYear}`
}

const IapProducts = () => {
  const { iapProducts, purchase, isProcessingPurchase } = useIap()
  const { remainingTransactions } = useRemainingTransactions()
  const fadeInProcessingPurchaseStyle = useFadeInStyle(isProcessingPurchase)

  return (
    <ModalScreen>
      <ScrollView contentContainerStyle={styles.header}>
        <Text style={styles.titleText}>Get more transactions</Text>
        <Text style={styles.descriptionText}>
          Your {NUMBER_OF_FREE_TRANSACTIONS} free transactions will reset on{" "}
          {getNextResetDate(remainingTransactions.freeTransactionsLastReset)}.
          Get a value pack as a backup to ensure a smooth and uninterrupted
          experience.
        </Text>
        <View style={styles.products}>
          {iapProducts.map((product) => (
            <TouchableOpacity
              key={product.sku}
              disabled={isProcessingPurchase}
              onPress={() => {
                purchase(product.sku)
              }}
              style={styles.product}
            >
              <View style={styles.productLabelContainer}>
                <Text style={styles.productLabel}>{product.label}</Text>
              </View>
              <View style={styles.productMainRow}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>
                  {product.localizedPrice}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <Animated.View
        style={[
          styles.spinnerContainer,
          fadeInProcessingPurchaseStyle,
          { zIndex: isProcessingPurchase ? 1 : -1 },
        ]}
      >
        <View>
          <Spinner color={COLORS.gray[800]} />
        </View>
        <Text style={styles.spinnerText}>Processing purchase...</Text>
      </Animated.View>
    </ModalScreen>
  )
}

export default IapProducts

const styles = StyleSheet.create({
  descriptionText: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
  },
  header: {
    alignItems: "center",
  },
  product: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.gray[400],
    borderRadius: SIZES.md,
    borderWidth: 1,
    marginTop: SIZES.xl,
    width: "100%",
  },
  productLabel: {
    ...FONTS.sm,
    color: COLORS.green[500],
    fontWeight: FONTWEIGHTS.semibold,
  },
  productLabelContainer: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.auroraLight,
    borderBottomRightRadius: SIZES.md,
    borderTopLeftRadius: SIZES.md,
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.xs,
  },
  productMainRow: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    flexDirection: "row",
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  productName: {
    ...FONTS.xl,
    color: COLORS.auroraDark,
    fontWeight: FONTWEIGHTS.semibold,
  },
  productPrice: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.semibold,
  },
  products: {
    marginTop: SIZES.xl,
    width: "100%",
  },
  spinnerContainer: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    height: "100%",
    justifyContent: "center",
    position: "absolute",
    width: "100%",
  },
  spinnerText: {
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.md,
  },
  titleText: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    marginBottom: SIZES.md,
    textAlign: "center",
  },
})
