import { useEffect } from "react"
import { StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { requestNotificationsPermission } from "../utils/notifications"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import { NOTIFICATIONS_LAST_ASKED } from "../utils/constants"
import Logo from "../components/Logo"
import { useSecureUserStorage } from "../hooks/useSecureUserStorage"

const Notifications = () => {
  const { setItem } = useSecureUserStorage()

  useEffect(() => {
    ;(async () => {
      await setItem(NOTIFICATIONS_LAST_ASKED, Date.now().toString())
    })()
  }, [])

  const handleAllow = async () => {
    await requestNotificationsPermission()
    navigate("Wallet")
  }

  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <View
          style={{
            position: "relative",
          }}
        >
          <Logo />
          <View style={styles.logoDecoration}>
            <View style={styles.logoCircle} />
          </View>
        </View>
        <Text
          style={{
            ...FONTS.xl,
            fontWeight: FONTWEIGHTS.medium,
            marginTop: SIZES["2xl"],
            textAlign: "center",
          }}
        >
          Allow notifications
        </Text>
        <Text
          style={{
            ...FONTS.lg,
            fontWeight: FONTWEIGHTS.light,
            textAlign: "center",
            maxWidth: 260,
            marginTop: SIZES.sm,
          }}
        >
          Aurora Pass will notify you when a new request is received
        </Text>
      </View>
      <View
        style={{
          width: "100%",
        }}
      >
        <Button onPress={handleAllow}>Allow notifications</Button>
        <Button
          type="transparent"
          style={{ marginTop: SIZES.sm }}
          onPress={() => navigate("Wallet")}
        >
          Maybe later
        </Button>
      </View>
    </View>
  )
}

export default Notifications

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[100],
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingTop: 100,
    paddingBottom: SIZES["4xl"],
  },
  textContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoDecoration: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: COLORS.gray[100],
    height: 28,
    width: 28,
    padding: SIZES.xs,
    borderRadius: 9999,
  },
  logoCircle: {
    height: "100%",
    width: "100%",
    backgroundColor: COLORS.red[500],
    borderRadius: 9999,
  },
})
