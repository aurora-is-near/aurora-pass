import { Pressable, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { AnimatedCircularProgress } from "react-native-circular-progress"

const totalTransactions: number = 50
const transactionsRemaining: number = 32

const TransactionsCount = () => {
  const percentage = (transactionsRemaining / totalTransactions) * 100

  const hasFreeTransactions = transactionsRemaining > 0

  return (
    <View
      style={{
        padding: SIZES.lg,
        borderTopColor: COLORS.gray[500],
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
        {hasFreeTransactions ? (
          <AnimatedCircularProgress
            size={30}
            width={3}
            rotation={0}
            fill={percentage}
            tintColor={COLORS.green.auroraDark}
            backgroundColor={COLORS.gray[500]}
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
                lineHeight: 0,
                fontWeight: "800",
                textAlign: "center",
              }}
            >
              !
            </Text>
          </View>
        )}
        <View
          style={{
            marginLeft: 10,
          }}
        >
          <Text style={[FONTS.md, { fontWeight: FONTWEIGHTS.normal }]}>
            Free transactions
          </Text>
          <Text
            style={{
              ...FONTS.sm,
              color: COLORS.gray[600],
              lineHeight: 0,
            }}
          >
            {transactionsRemaining}/{totalTransactions} remaining
          </Text>
        </View>
      </View>
      <Pressable
        style={{
          backgroundColor: hasFreeTransactions
            ? COLORS.gray[500]
            : COLORS.green.auroraDark,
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
    </View>
  )
}

export default TransactionsCount
