import { useEffect, useMemo, useState } from "react"
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { setItemAsync } from "expo-secure-store"
import { navigate, navigationRef } from "../../utils/RootNavigation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { getMnemonic } from "../../hooks/useWallet"
import { BACKUP_DONE } from "../../utils/constants"

const Test = () => {
  const [mnemonicIndexes, setMnemonicIndexes] = useState<number[]>([])
  const [selectedWords, setSelectedWords] = useState<string[]>([])
  const [mnemonic, setMnemonic] = useState<string[]>([])

  useEffect(() => {
    ;(async () => {
      try {
        const mnemonic = await getMnemonic({ skipAuth: true })
        setMnemonic(mnemonic.split(" "))
      } catch (error) {
        console.error(error)
        navigationRef.goBack()
      }
    })()
  }, [])

  const regenerateTest = () => {
    setSelectedWords([])
    setMnemonicIndexes(
      [...Array(12).keys()]
        .sort(() => Math.random() - 0.5)
        .slice(0, 4)
        .sort((a, b) => a - b)
    )
  }

  useEffect(() => regenerateTest(), [])

  useEffect(() => {
    if (selectedWords.length !== 4) return
    ;(async () => {
      await setItemAsync(BACKUP_DONE, "true")
      navigate("MnemonicComplete")
    })()
  }, [selectedWords])

  const shuffledMnemonic = useMemo(
    () => [...mnemonic].sort(() => Math.random() - 0.5),
    [mnemonic]
  )

  const handleWordSelect = (word: string) => {
    if (selectedWords.length >= 4) return

    const correctWordIndex = mnemonicIndexes[selectedWords.length]

    if (mnemonic[correctWordIndex] === word) {
      setSelectedWords((prev) => [...prev, word])
    } else {
      regenerateTest()
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={styles.container}
      >
        <Text style={styles.heading}>Confirm your recovery phrase</Text>
        <Text style={styles.paragraph}>
          To be sure you wrote down your recovery phrase correctly, please
          select the correct words in the fields below.
        </Text>
        <View style={styles.mnemonicBox}>
          {mnemonicIndexes.map((key, index) => {
            const active = selectedWords.length === index

            return (
              <View key={key} style={styles.mnemonicPhraseContainer}>
                <View
                  style={[
                    styles.mnemonicPhrase,
                    { borderColor: active ? COLORS.gray.text : "transparent" },
                  ]}
                >
                  <Text style={styles.mnemonicNumber}>{key + 1}</Text>
                  <Text style={{ ...FONTS.lg, fontWeight: FONTWEIGHTS.medium }}>
                    {selectedWords[index]}
                  </Text>
                </View>
                <View
                  style={{
                    width: SIZES.spacing.xl,
                  }}
                />
              </View>
            )
          })}
        </View>
        <View style={styles.mnemonicButtonContainer}>
          {shuffledMnemonic.map((word) => {
            const disabled = selectedWords.includes(word)

            return (
              <Pressable
                key={word}
                style={[styles.mnemonicButton, { opacity: disabled ? 0.5 : 1 }]}
                onPress={() => handleWordSelect(word)}
                disabled={disabled}
              >
                <Text
                  style={{
                    ...FONTS.md,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    color: COLORS.white,
                  }}
                >
                  {word}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default Test

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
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
  mnemonicBox: {
    width: "100%",
    marginTop: SIZES.spacing.xl,
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.lg,
    padding: SIZES.spacing.xl,
    paddingBottom: SIZES.spacing.xl - SIZES.spacing.md,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  mnemonicPhraseContainer: {
    width: "50%",
    flexDirection: "row",
    marginBottom: SIZES.spacing.md,
  },
  mnemonicPhrase: {
    flex: 1,
    flexDirection: "row",
    padding: SIZES.spacing.sm,
    borderWidth: 2,
    borderRadius: SIZES.radius.sm,
  },
  mnemonicNumber: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.medium,
    color: COLORS.gray.dark,
    width: 30,
  },
  mnemonicButtonContainer: {
    marginTop: SIZES.spacing.xl,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  mnemonicButton: {
    borderRadius: SIZES.radius.full,
    marginTop: SIZES.spacing.sm,
    marginLeft: SIZES.spacing.sm,
    backgroundColor: COLORS.green.auroraDark,
  },
})
