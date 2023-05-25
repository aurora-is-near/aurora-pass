import { Pressable, StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import NotificationIcon from "../../icons/NotificationIcon"
import useBalances from "../../hooks/useBalances"
import UserIcon from "../../icons/UserIcon"
import { navigate } from "../../utils/RootNavigation"

const Balance = () => {
  const { totalPortfolioValue } = useBalances()
  const formattedValue = totalPortfolioValue?.toFixed(2)
  const integer = formattedValue?.split(".")[0]
  const decimal = formattedValue?.split(".")[1]

  return (
    <View style={styles.container}>
      <View>
        <Text style={[FONTS.sm, { fontWeight: FONTWEIGHTS.normal, marginBottom: SIZES.xs }]}>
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
        {/* <Pressable style={styles.button}>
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
        </Pressable> */}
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
  container: {
    paddingHorizontal: SIZES.lg,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  buttonsContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  button: {
    padding: SIZES.sm,
    position: "relative",
  },
  notificationCircleContainer: {
    borderRadius: 9999,
    backgroundColor: COLORS.white,
    height: 10,
    width: 10,
    position: "absolute",
    top: 3,
    right: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationCircle: {
    backgroundColor: "green",
    height: 5,
    width: 5,
    borderRadius: 9999,
  },
})
