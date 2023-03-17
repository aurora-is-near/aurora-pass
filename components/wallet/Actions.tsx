import { Pressable, StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { getItemAsync, setItemAsync } from "expo-secure-store"
import { navigate } from "../../utils/RootNavigation"
import ArrowDownIcon from "../../assets/icons/ArrowDownIcon"
import ArrowUpIcon from "../../assets/icons/ArrowUpIcon"
import SwapIcon from "../../assets/icons/SwapIcon"
import XIcon from "../../assets/icons/XIcon"
import useBalances from "../../hooks/useBalances"
import Button from "../Button"
import { useEffect, useState } from "react"
import { BACKUP_DISMISSED, BACKUP_DONE } from "../../utils/constants"

const ONE_DAY = 60 * 60 * 24 * 1000

const Actions = ({ isBackupDone }: { isBackupDone?: boolean }) => {
  const { totalPortfolioValue } = useBalances()
  const noTokens = totalPortfolioValue === 0
  const [showBackupPrompt, setShowBackupPrompt] = useState(false)

  const dismissBackupPrompt = async () => {
    await setItemAsync(BACKUP_DISMISSED, Date.now().toString())
    setShowBackupPrompt(false)
  }

  useEffect(() => {
    ;(async () => {
      const backupDone = await getItemAsync(BACKUP_DONE)
      const backupDismissed = await getItemAsync(BACKUP_DISMISSED)

      if (!!backupDone) return setShowBackupPrompt(false)

      if (Date.now() - Number(backupDismissed) > ONE_DAY) {
        setShowBackupPrompt(true)
      }
    })()
  }, [isBackupDone])

  return (
    <View style={styles.container}>
      <View style={styles.buttonRow}>
        <Button
          onPress={() => console.log("receive")}
          size="sm"
          fontSize="md"
          type="secondary"
          style={{ flex: 1 }}
          icon={
            <ArrowDownIcon
              color={COLORS.green.dark}
              style={{
                height: 12,
                width: 10,
              }}
            />
          }
        >
          Receive
        </Button>
        <Button
          onPress={() => console.log("send")}
          size="sm"
          fontSize="md"
          type="secondary"
          style={{ flex: 1, marginHorizontal: 10 }}
          disabled={noTokens}
          icon={
            <ArrowUpIcon
              color={COLORS.green.dark}
              style={{
                height: 12,
                width: 10,
              }}
            />
          }
        >
          Send
        </Button>
        <Button
          onPress={() => console.log("swap")}
          size="sm"
          fontSize="md"
          type="secondary"
          style={{ flex: 1 }}
          disabled={noTokens}
          icon={
            <SwapIcon
              color={COLORS.green.dark}
              style={{
                height: 12,
                width: 16,
              }}
            />
          }
        >
          Swap
        </Button>
      </View>

      {showBackupPrompt && (
        <View style={styles.backupPromptContainer}>
          <Pressable
            onPress={dismissBackupPrompt}
            style={styles.dismissBackupButton}
          >
            <View
              style={{
                height: 11,
                width: 11,
              }}
            >
              <XIcon color={COLORS.black} />
            </View>
          </Pressable>
          <Text
            style={{
              ...FONTS.md,
              fontWeight: FONTWEIGHTS.normal,
            }}
          >
            Backup your wallet
          </Text>
          <Text
            style={{
              ...FONTS.sm,
              marginTop: SIZES.spacing.xs,
              color: "#62563D",
            }}
          >
            Record your recovery phrase so you can restore your wallet in the
            future.
          </Text>
          <View
            style={{
              marginTop: 10,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Button
              type="black"
              size="sm"
              fontSize="sm"
              onPress={() => navigate("Mnemonic")}
            >
              Backup now
            </Button>
            <Button
              type="secondary"
              size="sm"
              fontSize="sm"
              style={{ backgroundColor: "#D6C695", marginLeft: 10 }}
              onPress={() => console.log("learn more")}
            >
              Learn more
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}

export default Actions

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIZES.spacing.lg,
    marginTop: 14,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: 15,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    ...FONTS.md,
    marginLeft: 10,
    color: COLORS.green.dark,
  },
  backupPromptContainer: {
    position: "relative",
    borderRadius: SIZES.radius.sm,
    padding: SIZES.spacing.lg,
    marginTop: SIZES.spacing.md,
    backgroundColor: "#FFE2A1",
  },
  dismissBackupButton: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
    top: 4,
    right: 4,
  },
})
