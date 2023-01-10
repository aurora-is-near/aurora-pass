import { Pressable, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import { AnimatedCircularProgress } from "react-native-circular-progress"

const totalTransactions = 50
const transactionsRemaining = 32

const TransactionsCount = () => {
  const percentage = (transactionsRemaining / totalTransactions) * 100

  return (
    <View
      style={{
        padding: SIZES.spacing.lg,
        borderTopColor: COLORS.gray.mid,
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
          fill={percentage}
          tintColor={COLORS.green.darkMint}
          backgroundColor={COLORS.gray.mid}
        />
        <View
          style={{
            marginLeft: 10,
          }}
        >
          <Text
            style={{
              ...FONTS.md,
            }}
          >
            Free transactions
          </Text>
          <Text
            style={{
              ...FONTS.sm,
              color: COLORS.gray.dark,
              lineHeight: 0,
            }}
          >
            {transactionsRemaining} remaining
          </Text>
        </View>
      </View>
      <Pressable
        style={{
          backgroundColor: COLORS.black,
          borderRadius: SIZES.radius.sm,
          paddingHorizontal: 15,
          paddingVertical: 7,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            color: COLORS.white,
            ...FONTS.sm,
          }}
        >
          Upgrade
        </Text>
      </Pressable>
    </View>
  )
}

export default TransactionsCount
