import { Pressable, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { AnimatedCircularProgress } from "react-native-circular-progress"
import { useIap } from "../../providers/IapProvider"
import { navigate } from "../../utils/RootNavigation"
import { TOTAL_TRANSACTIONS } from "../../utils/constants"
import { featureFlags } from "../../feature-flags"
import InfoIconSmall from "../../icons/InfoIconSmall"
import { useRemainingTransactions } from "../../hooks/useRemainingTransactions"

const TransactionsCount = () => {
  const { remainingTransactions, isLoading } = useRemainingTransactions()
  const { freeTransactions } = remainingTransactions;
  const percentage = (freeTransactions / TOTAL_TRANSACTIONS) * 100
  const { iapProducts } = useIap()

  const hasFreeTransactions = freeTransactions > 0

  return (
    <View
      style={{
        padding: SIZES.lg,
        borderTopColor: COLORS.gray[300],
        borderTopWidth: 1,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          flex: 1,
        }}
      >
        {(hasFreeTransactions || isLoading) ? (
          <AnimatedCircularProgress
            size={30}
            width={3}
            rotation={0}
            fill={percentage}
            tintColor={COLORS.auroraDark}
            backgroundColor={COLORS.gray[300]}
          />
        ) : (
          <View
            style={{
              height: 30,
              width: 30,
              borderWidth: 3,
              borderColor: COLORS.yellow[500],
              borderRadius: 9999,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: COLORS.yellow[500],
                fontSize: 18,
                lineHeight: 18,
                fontWeight: "800",
                textAlign: "center",
              }}
            >
              !
            </Text>
          </View>
        )}
        <Pressable
          style={{
            paddingHorizontal: SIZES.sm,
          }}
          onPress={() => navigate("TransactionsExplainer")}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text style={[FONTS.md, { fontWeight: FONTWEIGHTS.normal }]}>
              Free transactions
            </Text>
            <InfoIconSmall
              color={COLORS.gray[400]}
              style={{
                marginLeft: 6,
                height: 18,
                width: 18,
              }}
            />
          </View>
          <Text
            style={{
              ...FONTS.sm,
              color: COLORS.gray[900],
              lineHeight: FONTS.sm.fontSize,
            }}
          >
            {freeTransactions}/{TOTAL_TRANSACTIONS} remaining
          </Text>
        </Pressable>
      </View>
      {!!iapProducts.length && featureFlags.getAsBoolean('transactions_enabled') && (
        <Pressable
          onPress={() => {
            navigate("IapProducts")
          }}
          style={{
            backgroundColor: hasFreeTransactions
              ? COLORS.gray[300]
              : COLORS.auroraDark,
            borderRadius: SIZES.sm,
            paddingHorizontal: 15,
            paddingVertical: 7,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              ...FONTS.sm,
              fontWeight: FONTWEIGHTS.normal,
              color: hasFreeTransactions ? COLORS.black : COLORS.white,
            }}
          >
            Get more
          </Text>
        </Pressable>
      )}
    </View>
  )
}

export default TransactionsCount
