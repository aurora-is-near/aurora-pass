import { Pressable, StyleSheet, Text, View } from "react-native"
import { useEffect, useState } from "react"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { navigate } from "../../utils/RootNavigation"
import ArrowDownIcon from "../../icons/ArrowDownIcon"
import ArrowUpIcon from "../../icons/ArrowUpIcon"
import XIcon from "../../icons/XIcon"
import useBalances from "../../hooks/useBalances"
import Button from "../Button"
import {
  BACKUP_DISMISSED,
  BACKUP_DONE,
  RECEIVE_ASSETS_INTRO_SHOWN,
  SEND_ASSETS_INTRO_SHOWN,
} from "../../utils/constants"
import { useSecureUserStorage } from "../../hooks/useSecureUserStorage"

const ONE_DAY = 60 * 60 * 24 * 1000

const Actions = ({ isBackupDone }: { isBackupDone?: boolean }) => {
  const { balances } = useBalances()
  const noTokens = balances.length === 0
  const [showBackupPrompt, setShowBackupPrompt] = useState(false)
  const { getItem, setItem, deleteItem } = useSecureUserStorage()

  const openReceiveModal = async () => {
    const savedValue = await getItem(RECEIVE_ASSETS_INTRO_SHOWN)
    const showIntro = savedValue ? !JSON.parse(savedValue) : true

    navigate("ReceiveModal", { showIntro })
  }

  const openSendModal = async () => {
    const savedValue = await getItem(SEND_ASSETS_INTRO_SHOWN)
    const showIntro = savedValue ? !JSON.parse(savedValue) : true

    navigate("SendModal", { showIntro })
  }

  const dismissBackupPrompt = async () => {
    await setItem(BACKUP_DISMISSED, Date.now().toString())
    setShowBackupPrompt(false)
  }

  useEffect(() => {
    ;(async () => {
      const backupDone = await getItem(BACKUP_DONE)
      const backupDismissed = await getItem(BACKUP_DISMISSED)

      if (backupDone) {
        return setShowBackupPrompt(false)
      }

      if (Date.now() - Number(backupDismissed) > ONE_DAY) {
        setShowBackupPrompt(true)
      }
    })()
  }, [getItem, isBackupDone])

  return (
    <View style={styles.container}>
      <View style={styles.buttonRow}>
        <Button
          onPress={openReceiveModal}
          size="sm"
          fontSize="md"
          type="secondary"
          style={{ flex: 1 }}
          icon={
            <ArrowDownIcon
              color={COLORS.green[700]}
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
          onPress={openSendModal}
          size="sm"
          fontSize="md"
          type="secondary"
          style={{ flex: 1, marginLeft: 10 }}
          disabled={noTokens}
          icon={
            <ArrowUpIcon
              color={COLORS.green[700]}
              style={{
                height: 12,
                width: 10,
              }}
            />
          }
        >
          Send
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
              marginTop: SIZES.xs,
              color: COLORS.transparentBlack(600),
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
          </View>
        </View>
      )}
    </View>
  )
}

export default Actions

const styles = StyleSheet.create({
  backupPromptContainer: {
    backgroundColor: COLORS.yellow[400],
    borderRadius: SIZES.sm,
    marginTop: SIZES.md,
    padding: SIZES.lg,
    position: "relative",
  },
  button: {
    alignItems: "center",
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.sm,
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 7,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  buttonText: {
    ...FONTS.md,
    color: COLORS.green[700],
    marginLeft: 10,
  },
  container: {
    marginTop: 14,
    paddingHorizontal: SIZES.lg,
  },
  dismissBackupButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: SIZES.sm,
    position: "absolute",
    right: SIZES.xs,
    top: SIZES.xs,
  },
})
