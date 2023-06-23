import { Pressable, StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import NotificationIcon from "../../icons/NotificationIcon"
import useBalances from "../../hooks/useBalances"
import UserIcon from "../../icons/UserIcon"
import { navigate } from "../../utils/RootNavigation"
import { featureFlags } from "../../feature-flags"

const Balance = () => {
  const { totalPortfolioValue } = useBalances()
  const formattedValue = totalPortfolioValue?.toFixed(2)
  const integer = formattedValue?.split(".")[0]
  const decimal = formattedValue?.split(".")[1]

  return (
    <View style={styles.container}>
      <View>
        <Text
          style={[
            FONTS.sm,
            { fontWeight: FONTWEIGHTS.normal, marginBottom: SIZES.xs },
          ]}
        >
          Portfolio balance
        </Text>
        <Text style={{ height: FONTS["4xl"].lineHeight }}>
          <Text style={[FONTS["4xl"], { fontWeight: FONTWEIGHTS.medium }]}>
            {integer !== undefined ? `$${integer}.` : null}
          </Text>
          <Text style={[FONTS.xl, { fontWeight: FONTWEIGHTS.medium }]}>
            {decimal !== undefined ? decimal : null}
          </Text>
        </Text>
      </View>
      <View style={styles.buttonsContainer}>
        {featureFlags.getAsBoolean("notifications_enabled") && (
          <Pressable style={styles.button}>
            <NotificationIcon
              color={COLORS.black}
              style={{
                height: 19,
                width: 19,
              }}
            />
            <View style={styles.notificationCircleContainer}>
              <View style={styles.notificationCircle} />
            </View>
          </Pressable>
        )}
        <Pressable
          onPress={() => navigate("Settings")}
          style={[
            styles.button,
            {
              marginRight: -6,
            },
          ]}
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

const styles = StyleSheet.create({
  button: {
    padding: SIZES.sm,
    position: "relative",
  },
  buttonsContainer: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.lg,
  },
  notificationCircle: {
    backgroundColor: "green",
    borderRadius: 9999,
    height: 5,
    width: 5,
  },
  notificationCircleContainer: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 9999,
    height: 10,
    justifyContent: "center",
    position: "absolute",
    right: 5,
    top: 3,
    width: 10,
  },
})
