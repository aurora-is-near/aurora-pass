import { setItemAsync } from "expo-secure-store"
import { useEffect } from "react"
import { StyleSheet, Text, View, Image } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { requestNotificationsPermission } from "../utils/notifications"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import { NOTIFICATIONS_LAST_ASKED } from "../utils/constants"

const Notifications = () => {
  useEffect(() => {
    ;(async () => {
      await setItemAsync(NOTIFICATIONS_LAST_ASKED, Date.now().toString())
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
          <View style={styles.logoContainer}>
            <Image
              source={require("../assets/AuroraTriangleGradient.png")}
              style={{
                height: 52,
                width: 52,
                resizeMode: "contain",
              }}
            />
          </View>
          <View style={styles.logoDecoration}>
            <View style={styles.logoCircle} />
          </View>
        </View>
        <Text
          style={{
            ...FONTS.xl,
            fontWeight: FONTWEIGHTS.medium,
            marginTop: SIZES.spacing["2xl"],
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
            marginTop: SIZES.spacing.sm,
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
          style={{ marginTop: SIZES.spacing.sm }}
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
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.spacing.xl,
    paddingTop: 100,
    paddingBottom: 50,
  },
  textContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoContainer: {
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: "#013F2D",
    alignItems: "center",
    justifyContent: "center",
  },
  logoDecoration: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: COLORS.gray.light,
    height: 28,
    width: 28,
    padding: 4,
    borderRadius: 9999,
  },
  logoCircle: {
    height: "100%",
    width: "100%",
    backgroundColor: "#F63D3D",
    borderRadius: 9999,
  },
})
