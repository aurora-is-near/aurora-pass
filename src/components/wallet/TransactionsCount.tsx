import { ReactNode } from "react"
import { Pressable, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { AnimatedCircularProgress } from "react-native-circular-progress"
import { useIap } from "../../providers/IapProvider"
import { navigate } from "../../utils/RootNavigation"
import InfoIconSmall from "../../icons/InfoIconSmall"

type TransactionsCountProps = {
  remainingTransactions: number
  totalTransactions?: number
  showGetMore?: boolean
  showInfoIcon?: boolean
  title: string
  isLoading: boolean
  isEmpty?: boolean
  ProgressIcon?: ReactNode
  progressColor?: string
}

const TransactionsCount = ({
  remainingTransactions,
  totalTransactions,
  showGetMore,
  showInfoIcon,
  title,
  isLoading,
  isEmpty,
  ProgressIcon,
  progressColor,
}: TransactionsCountProps) => {
  const { iapProducts } = useIap()
  const percentage = (
    remainingTransactions / (totalTransactions ?? remainingTransactions)
  ) * 100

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
        <AnimatedCircularProgress
          size={30}
          width={3}
          rotation={0}
          fill={isLoading ? 0 : percentage}
          tintColor={progressColor ?? COLORS.auroraDark}
          backgroundColor={COLORS.gray[300]}
        >
          {() => <>{ProgressIcon}</>}
        </AnimatedCircularProgress>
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
              {title}
            </Text>
            {showInfoIcon && (
              <InfoIconSmall
                color={COLORS.gray[400]}
                style={{
                  marginLeft: 6,
                  height: 18,
                  width: 18,
                }}
              />
            )}
          </View>
          <Text
            style={{
              ...FONTS.sm,
              color: COLORS.gray[900],
              lineHeight: FONTS.sm.fontSize,
            }}
          >
            {remainingTransactions}
            {totalTransactions ? `/${totalTransactions} ` : ' '}
            remaining
          </Text>
        </Pressable>
      </View>
      {!!iapProducts.length && showGetMore && (
        <Pressable
          onPress={() => {
            navigate("IapProducts")
          }}
          style={{
            backgroundColor: isEmpty
              ? COLORS.auroraDark
              : COLORS.gray[300],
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
              color: isEmpty ? COLORS.white : COLORS.black,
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
