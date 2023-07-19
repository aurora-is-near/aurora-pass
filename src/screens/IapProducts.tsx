import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { ScrollView } from "react-native-gesture-handler"
import Animated from "react-native-reanimated"
import { useEffect, useState } from "react"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { useIap } from "../providers/IapProvider"
import ModalScreen from "../components/ModalScreen"
import { useRemainingTransactions } from "../hooks/useRemainingTransactions"
import Spinner from "../components/Spinner"
import { useFadeInStyle } from "../hooks/useFadeInStyle"
import Button from "../components/Button"
import { IapProductDetails, IapProductSku } from "../types/custom"

const IapProducts = () => {
  const { purchase, isProcessingPurchase, iapProducts } = useIap()
  const { remainingTransactions } = useRemainingTransactions()
  const fadeInProcessingPurchaseStyle = useFadeInStyle(isProcessingPurchase)
  const [selectedSku, setSelectedSku] = useState<IapProductSku>()
  const hasMultipleProducts = iapProducts.length > 1

  useEffect(() => {
    const mostExpensiveProduct = iapProducts.reduce<
      IapProductDetails | undefined
    >((acc, iapProduct): IapProductDetails | undefined => {
      if (!acc || Number(acc.price) < Number(iapProduct.price)) {
        return iapProduct
      }

      return acc
    }, undefined)

    if (mostExpensiveProduct) {
      setSelectedSku(mostExpensiveProduct.sku)
    }
  }, [iapProducts])

  const onPurchasePress = () => {
    if (!selectedSku) {
      throw new Error("No product selected when attempting purchase")
    }

    purchase(selectedSku)
  }

  return (
    <ModalScreen>
      <ScrollView contentContainerStyle={styles.header}>
        <Text style={styles.titleText}>Get more transactions</Text>
        <Text style={styles.descriptionText}>
          You have {remainingTransactions.freeTransactions} free transactions
          remaining. Get a value pack as a backup to ensure a smooth and
          uninterrupted experience.
        </Text>
        <View style={styles.products}>
          {iapProducts.map((product) => {
            const isSelected =
              hasMultipleProducts && selectedSku === product.sku

            return (
              <TouchableOpacity
                key={product.sku}
                disabled={isProcessingPurchase}
                onPress={() => {
                  if (hasMultipleProducts) {
                    setSelectedSku(product.sku)
                  } else {
                    onPurchasePress()
                  }
                }}
                style={[
                  styles.product,
                  {
                    borderColor: isSelected
                      ? COLORS.auroraDark
                      : COLORS.gray[400],
                    borderWidth: isSelected ? 2 : 1,
                  },
                ]}
              >
                {product.label && (
                  <View style={styles.productLabelContainer}>
                    <Text style={styles.productLabel}>{product.label}</Text>
                  </View>
                )}
                <View
                  style={[
                    styles.productMainRow,
                    {
                      paddingBottom: product.label ? SIZES.lg : SIZES.xl,
                      paddingTop: product.label ? SIZES.md : SIZES.xl,
                    },
                  ]}
                >
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productPrice}>
                    {product.localizedPrice}
                  </Text>
                </View>
              </TouchableOpacity>
            )
          })}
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
      <Button onPress={onPurchasePress}>Purchase</Button>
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
