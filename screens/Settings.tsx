import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { useAuth } from "../hooks/useAuth"
import ChevronRightIcon from "../assets/icons/ChevronRightIcon"
import ProfileIcon from "../assets/icons/ProfileIcon"
import appInfo from "../app.json"
import useWalletConnect from "../hooks/useWalletConnect"
import useWallet from "../hooks/useWallet"
import { navigate } from "../utils/RootNavigation"
import { getItemAsync } from "expo-secure-store"
import { BACKUP_DONE } from "../utils/constants"
import * as Linking from "expo-linking"

const SettingsButton = ({
  children,
  showBorder,
  onPress,
}: {
  children: string
  showBorder?: boolean
  onPress: () => void
}) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.button,
      showBorder && { borderBottomWidth: 1, borderColor: COLORS.gray.mid },
    ]}
  >
    <Text style={styles.buttonText}>{children}</Text>
    <ChevronRightIcon
      color={COLORS.gray.dark}
      style={{ width: SIZES.spacing.md, height: SIZES.spacing.md }}
    />
  </Pressable>
)

const Settings = () => {
  const { user, signOut } = useAuth()
  const { deleteAllPairings } = useWalletConnect()
  const { deleteWallet } = useWallet()

  if (!user) return null

  const version = appInfo.expo.version

  const resetWallet = async () => {
    const backupDone = await getItemAsync(BACKUP_DONE)

    if (!backupDone) {
      return Alert.alert(
        "Wallet not backed up!",
        "You must back up your wallet before resetting it.",
        [
          { text: "Backup wallet", onPress: () => navigate("Mnemonic") },
          {
            text: "Cancel",
            style: "cancel",
          },
        ]
      )
    }

    Alert.alert(
      "Are you sure you want to reset your wallet?",
      "Your Aurora Pass will be completely reset.",
      [
        {
          text: "Continue",
          onPress: () => {
            deleteAllPairings()
            deleteWallet()
            signOut()
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    )
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      alwaysBounceVertical={false}
    >
      <View style={styles.iconContainer}>
        <ProfileIcon
          color="#AFBFBA"
          style={{
            height: "100%",
            width: "100%",
          }}
        />
      </View>
      <Text style={styles.emailText}>{user.email}</Text>

      <View style={[styles.buttonContainer, { marginTop: 45 }]}>
        <SettingsButton onPress={() => console.log("change email")}>
          Change email
        </SettingsButton>
      </View>

      <View style={[styles.buttonContainer, { marginTop: SIZES.spacing.md }]}>
        <SettingsButton onPress={() => navigate("Mnemonic")} showBorder>
          Back up wallet
        </SettingsButton>
        <SettingsButton onPress={resetWallet}>Reset wallet</SettingsButton>
      </View>

      <Text style={styles.subheading}>Find out more</Text>
      <View style={[styles.buttonContainer, { marginTop: SIZES.spacing.md }]}>
        <SettingsButton
          onPress={() => Linking.openURL("https://aurora.dev/")}
          showBorder
        >
          About Aurora
        </SettingsButton>
        <SettingsButton onPress={() => Linking.openURL("https://aurora.plus/")}>
          Aurora+
        </SettingsButton>
      </View>

      <View style={styles.logoContainer}>
        <Image
          source={require("../assets/AuroraTriangleGradient.png")}
          style={{
            height: 19,
            width: 19,
            resizeMode: "contain",
          }}
        />
      </View>
      <Text
        style={{
          ...FONTS.sm,
          marginTop: SIZES.spacing.lg,
          fontWeight: FONTWEIGHTS.normal,
        }}
      >
        Aurora Pass v{version}
      </Text>
      <Text
        style={{
          ...FONTS.sm,
          color: COLORS.gray.dark,
          marginTop: SIZES.spacing.xs,
          fontWeight: FONTWEIGHTS.normal,
        }}
      >
        &copy; Aurora Labs. All Rights Reserved.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    backgroundColor: COLORS.gray.light,
    paddingHorizontal: SIZES.spacing.xl,
    paddingTop: 40,
    paddingBottom: 60,
  },
  iconContainer: {
    height: 80,
    width: 80,
    borderRadius: SIZES.radius.full,
    backgroundColor: COLORS.white,
    padding: SIZES.spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  emailText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.spacing.xl,
  },
  buttonContainer: {
    borderRadius: SIZES.radius.lg,
    overflow: "hidden",
    width: "100%",
  },
  button: {
    backgroundColor: COLORS.white,
    padding: SIZES.spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buttonText: { ...FONTS.lg, fontWeight: FONTWEIGHTS.normal, lineHeight: 0 },
  subheading: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    width: "100%",
    marginTop: SIZES.spacing["2xl"],
    paddingLeft: SIZES.spacing.md,
    color: COLORS.gray.dark,
  },
  logoContainer: {
    marginTop: 40,
    height: 40,
    width: 40,
    borderRadius: 10,
    backgroundColor: "#013F2D",
    alignItems: "center",
    justifyContent: "center",
  },
  signOutButton: {
    marginTop: SIZES.spacing.lg,
    backgroundColor: COLORS.white,
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: SIZES.spacing.md,
    borderRadius: SIZES.radius.full,
  },
  signOutButtonText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.medium,
  },
})

export default Settings
