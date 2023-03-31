import { useEffect, useState } from "react"
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { navigate, navigationRef } from "../../utils/RootNavigation"
import * as Clipboard from "expo-clipboard"
import Checkbox from "expo-checkbox"
import { getMnemonic } from "../../hooks/useWallet"
import Button from "../../components/Button"
import InfoIcon from "../../assets/icons/InfoIcon"
import CopyIcon from "../../assets/icons/CopyIcon"
import CheckIcon from "../../assets/icons/CheckIcon"

const MnemonicPhrase = ({
  children,
  number,
}: {
  children: string
  number: number
}) => (
  <View style={styles.mnemonicPhraseContainer}>
    <Text style={styles.mnemonicNumber}>{number}</Text>
    <Text style={{ ...FONTS.lg, fontWeight: FONTWEIGHTS.medium }}>
      {children}
    </Text>
  </View>
)

const Phrase = () => {
  const [checked, setChecked] = useState(false)
  const [didCopy, setDidCopy] = useState(false)
  const [mnemonic, setMnemonic] = useState<string[]>([])

  useEffect(() => {
    ;(async () => {
      try {
        const mnemonic = await getMnemonic({})
        setMnemonic(mnemonic.split(" "))
      } catch (error) {
        console.error(error)
        navigationRef.goBack()
      }
    })()
  }, [])

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000)
      return () => clearTimeout(timeout)
    }
  }, [didCopy])

  const toggleCheckbox = () => setChecked((prev) => !prev)

  const copyMnemonic = async () => {
    await Clipboard.setStringAsync(mnemonic.join(" "))
    setDidCopy(true)
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={styles.container}
      >
        <View />

        <View>
          <Text style={styles.heading}>Your recovery phrase</Text>
          <Text style={styles.paragraph}>
            Write down your recovery phrase in the correct order and store it in
            a safe place.
          </Text>

          <View style={styles.infoContainer}>
            <InfoIcon
              color="#62563D"
              style={{
                height: 24,
                width: 24,
                flex: 1,
                marginRight: SIZES.spacing.sm,
              }}
            />
            <Text style={styles.infoText}>
              Never share your recovery phrase with anyone, store it securely!
            </Text>
          </View>
          <View style={styles.mnemonicBox}>
            <View style={styles.mnemonicHalf}>
              {mnemonic.slice(0, 6).map((word: string, index) => (
                <MnemonicPhrase key={word} number={index + 1}>
                  {word}
                </MnemonicPhrase>
              ))}
            </View>
            <View style={styles.mnemonicHalf}>
              {mnemonic.slice(6, 12).map((word: string, index) => (
                <MnemonicPhrase key={word} number={index + 7}>
                  {word}
                </MnemonicPhrase>
              ))}
            </View>
          </View>
          <Pressable onPress={copyMnemonic} style={styles.copyButton}>
            <View style={styles.copyIcon}>
              {didCopy ? (
                <CheckIcon
                  color={COLORS.gray.dark}
                  style={{
                    height: 18,
                    width: 18,
                  }}
                />
              ) : (
                <CopyIcon
                  color={COLORS.gray.dark}
                  style={{
                    height: 28,
                    width: 28,
                  }}
                />
              )}
            </View>
            <Text style={styles.copyText}>Copy</Text>
          </Pressable>
        </View>

        <View
          style={{
            width: "100%",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              marginTop: SIZES.spacing.md,
            }}
          >
            <Checkbox
              style={{ marginTop: SIZES.spacing.xs }}
              value={checked}
              onValueChange={toggleCheckbox}
            />
            <Pressable style={styles.checkBoxButton} onPress={toggleCheckbox}>
              <Text style={styles.checkBoxText}>
                I understand that if I lose my recovery phrase, I will lose
                access to my funds
              </Text>
            </Pressable>
          </View>
          <Button
            disabled={!checked || !mnemonic.length}
            style={{
              marginTop: SIZES.spacing.lg,
            }}
            onPress={() => navigate("MnemonicTest")}
          >
            Continue
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default Phrase

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.spacing.xl,
    paddingBottom: 25,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
    marginTop: SIZES.spacing.sm,
    color: COLORS.gray.text,
  },
  infoContainer: {
    backgroundColor: "#FFE2A1",
    width: "100%",
    borderRadius: SIZES.radius.lg,
    paddingVertical: SIZES.spacing.sm,
    paddingHorizontal: SIZES.spacing.md,
    marginTop: SIZES.spacing.md,
    flexDirection: "row",
  },
  infoText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    flexShrink: 1,
    color: "#62563D",
  },
  mnemonicBox: {
    width: "100%",
    marginTop: SIZES.spacing.md,
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.lg,
    padding: SIZES.spacing.xl,
    flexDirection: "row",
  },
  mnemonicHalf: {
    width: "50%",
    marginBottom: -SIZES.spacing.md,
  },
  mnemonicPhraseContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: SIZES.spacing.md,
  },
  mnemonicNumber: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.medium,
    color: COLORS.gray.dark,
    width: 30,
  },
  copyButton: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.spacing.md,
  },
  copyIcon: {
    height: 28,
    width: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  copyText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.medium,
    color: COLORS.gray.dark,
    marginLeft: SIZES.spacing.sm,
  },
  checkBoxButton: {
    flex: 1,
    marginLeft: 10,
  },
  checkBoxText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
  },
})
