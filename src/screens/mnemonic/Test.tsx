import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Animated,
} from "react-native"
import { navigate, navigationRef } from "../../utils/RootNavigation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import useWallet from "../../hooks/useWallet"
import { BACKUP_DONE } from "../../utils/constants"
import { useSecureUserStorage } from "../../hooks/useSecureUserStorage"
import { logger } from "../../logger"
import { SecureScreen } from "../../components/SecureScreen"

const Test = () => {
  const [mnemonicIndexes, setMnemonicIndexes] = useState<number[]>([])
  const [selectedWords, setSelectedWords] = useState<string[]>([])
  const [mnemonic, setMnemonic] = useState<string[]>([])
  const { getMnemonic } = useWallet()
  const { setItem } = useSecureUserStorage()
  const shakeTranslate = useRef(new Animated.Value(0))

  const shake = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shakeTranslate.current, {
          toValue: -4,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(shakeTranslate.current, {
          toValue: 4,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(shakeTranslate.current, {
          toValue: 0,
          duration: 40,
          useNativeDriver: true,
        }),
      ]),
      { iterations: 2 }
    ).start()
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        const mnemonic = await getMnemonic({ skipAuth: true })
        setMnemonic(mnemonic.split(" "))
      } catch (error) {
        logger.error(error)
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
      await setItem(BACKUP_DONE, "true")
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
      shake()
      regenerateTest()
    }
  }

  return (
    <SecureScreen>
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
          <Animated.View
            style={[
              styles.mnemonicBox,
              { transform: [{ translateX: shakeTranslate.current }] },
            ]}
          >
            {mnemonicIndexes.map((key, index) => {
              const active = selectedWords.length === index

              return (
                <View key={key} style={styles.mnemonicPhraseContainer}>
                  <View
                    style={[
                      styles.mnemonicPhrase,
                      { borderColor: active ? COLORS.gray[900] : "transparent" },
                    ]}
                  >
                    <Text style={styles.mnemonicNumber}>{key + 1}</Text>
                    <Text style={{ ...FONTS.lg, fontWeight: FONTWEIGHTS.medium }}>
                      {selectedWords[index]}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: SIZES.xl,
                    }}
                  />
                </View>
              )
            })}
          </Animated.View>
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
                  <Text style={styles.mnemonicButtonText}>{word}</Text>
                </Pressable>
              )
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SecureScreen>
  )
}

export default Test

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.gray[100],
    alignItems: "center",
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["2xl"],
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
    marginTop: SIZES.sm,
    color: COLORS.gray[900],
  },
  mnemonicBox: {
    width: "100%",
    marginTop: SIZES["2xl"],
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.lg,
    padding: SIZES.xl,
    paddingBottom: SIZES.xl - SIZES.md,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  mnemonicPhraseContainer: {
    width: "50%",
    flexDirection: "row",
    marginBottom: SIZES.md,
  },
  mnemonicPhrase: {
    flex: 1,
    flexDirection: "row",
    padding: SIZES.sm,
    borderWidth: 2,
    borderRadius: SIZES.sm,
  },
  mnemonicNumber: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.medium,
    color: COLORS.gray[900],
    width: 30,
  },
  mnemonicButtonContainer: {
    marginTop: SIZES["2xl"],
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  mnemonicButton: {
    borderRadius: SIZES.full,
    marginTop: SIZES.sm,
    marginLeft: SIZES.sm,
    backgroundColor: COLORS.auroraDark,
  },
  mnemonicButtonText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    paddingHorizontal: 17,
    paddingVertical: 12,
    color: COLORS.white,
  },
})
