import { useEffect } from "react"
import { StyleSheet, Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { requestNotificationsPermission } from "../../utils/notifications"
import { navigate } from "../../utils/RootNavigation"
import Button from "../../components/Button"
import { NOTIFICATIONS_LAST_ASKED } from "../../utils/constants"
import Logo from "../../components/Logo"

const Notifications = () => {
  useEffect(() => {
    ;(async () => {
      await AsyncStorage.setItem(
        NOTIFICATIONS_LAST_ASKED,
        Date.now().toString()
      )
    })()
  }, [])

  const handleAllow = async () => {
    await requestNotificationsPermission()
    navigate("HomeTabs")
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
          onPress={() => navigate("HomeTabs")}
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
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: SIZES["4xl"],
    paddingHorizontal: SIZES.xl,
    paddingTop: 100,
  },
  logoCircle: {
    backgroundColor: COLORS.red[500],
    borderRadius: 9999,
    height: "100%",
    width: "100%",
  },
  logoDecoration: {
    backgroundColor: COLORS.gray[100],
    borderRadius: 9999,
    height: 28,
    padding: SIZES.xs,
    position: "absolute",
    right: -6,
    top: -6,
    width: 28,
  },
  textContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
})
