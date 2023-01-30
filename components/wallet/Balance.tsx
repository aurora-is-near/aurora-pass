import { Pressable, Text, View } from "react-native"
import NotificationIcon from "../../assets/icons/Notification"
import UserIcon from "../../assets/icons/User"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import useBalances from "../../hooks/useBalances"

const Balance = () => {
  const { totalPortfolioValue } = useBalances()
  const formattedValue = totalPortfolioValue?.toFixed(2)
  const integer = formattedValue?.split(".")[0]
  const decimal = formattedValue?.split(".")[1]

  return (
    <View
      style={{
        paddingHorizontal: SIZES.spacing.lg,
        flexDirection: "row",
        justifyContent: "space-between",
      }}
    >
      <View>
        <Text
          style={{
            ...FONTS.sm,
          }}
        >
          Portfolio balance
        </Text>
        <Text style={{ height: FONTS["4xl"].lineHeight }}>
          <Text
            style={{
              ...FONTS["4xl"],
            }}
          >
            {integer !== undefined ? `$${integer}.` : null}
          </Text>
          <Text
            style={{
              ...FONTS.xl,
            }}
          >
            {decimal !== undefined ? decimal : null}
          </Text>
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
        }}
      >
        <Pressable
          style={{
            padding: SIZES.spacing.sm,
            position: "relative",
          }}
        >
          <NotificationIcon
            color={COLORS.black}
            style={{
              height: 19,
              width: 19,
            }}
          />
          <View
            style={{
              borderRadius: 9999,
              backgroundColor: COLORS.white,
              height: 10,
              width: 10,
              position: "absolute",
              top: 3,
              right: 5,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                backgroundColor: "green",
                height: 5,
                width: 5,
                borderRadius: 9999,
              }}
            />
          </View>
        </Pressable>
        <Pressable
          style={{
            padding: SIZES.spacing.sm,
            marginRight: -6,
          }}
        >
          <UserIcon
            color={COLORS.black}
            style={{
              height: 20,
              width: 20,
            }}
          />
        </Pressable>
      </View>
    </View>
  )
}

export default Balance
