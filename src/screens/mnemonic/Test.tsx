import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  Animated,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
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
  }, [getMnemonic])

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
    if (selectedWords.length !== 4) {
      return
    }

    ;(async () => {
      await AsyncStorage.setItem(BACKUP_DONE, "true")
      navigate("MnemonicComplete")
    })()
  }, [selectedWords, setItem])

  const shuffledMnemonic = useMemo(
    () => [...mnemonic].sort(() => Math.random() - 0.5),
    [mnemonic]
  )

  const handleWordSelect = (word: string) => {
    if (selectedWords.length >= 4) {
      return
    }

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
                      {
                        borderColor: active ? COLORS.gray[900] : "transparent",
                      },
                    ]}
                  >
                    <Text style={styles.mnemonicNumber}>{key + 1}</Text>
                    <Text
                      style={{ ...FONTS.lg, fontWeight: FONTWEIGHTS.medium }}
                    >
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
                  style={[
                    styles.mnemonicButton,
                    { opacity: disabled ? 0.5 : 1 },
                  ]}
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
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flexGrow: 1,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["2xl"],
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
  },
  mnemonicBox: {
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.lg,
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: SIZES["2xl"],
    padding: SIZES.xl,
    paddingBottom: SIZES.xl - SIZES.md,
    width: "100%",
  },
  mnemonicButton: {
    backgroundColor: COLORS.auroraDark,
    borderRadius: SIZES.full,
    marginLeft: SIZES.sm,
    marginTop: SIZES.sm,
  },
  mnemonicButtonContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: SIZES["2xl"],
  },
  mnemonicButtonText: {
    ...FONTS.md,
    color: COLORS.white,
    fontWeight: FONTWEIGHTS.normal,
    paddingHorizontal: 17,
    paddingVertical: 12,
  },
  mnemonicNumber: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.medium,
    width: 30,
  },
  mnemonicPhrase: {
    borderRadius: SIZES.sm,
    borderWidth: 2,
    flex: 1,
    flexDirection: "row",
    padding: SIZES.sm,
  },
  mnemonicPhraseContainer: {
    flexDirection: "row",
    marginBottom: SIZES.md,
    width: "50%",
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    marginTop: SIZES.sm,
    textAlign: "center",
  },
})
