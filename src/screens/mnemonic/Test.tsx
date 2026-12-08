import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Animated, Pressable, ScrollView, Text, View } from "react-native"
import clsx from "clsx"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import { navigationRef } from "../../utils/RootNavigation"
import { MnemonicStackParamList } from "../../types/navigation"
import useTheme from "../../hooks/useTheme"
import { useWallet } from "../../hooks/useWallet"
import { BACKUP_DONE } from "../../utils/constants"
import { useSecureUserStorage } from "../../hooks/useSecureUserStorage"
import { logger } from "../../logger"
import { SecureScreen } from "../../components/SecureScreen"
import ModalScreen from "../../components/ModalScreen"
import Container from "../../components/Container"
import ArrowLeftSmIcon from "../../icons/ArrowLeftSmIcon"
import useMixpanel from "../../hooks/useMixpanel"
import { KeyValueStorage } from "../../key-value-storage"

const Test = () => {
  const navigation = useNavigation<NavigationProp<MnemonicStackParamList>>()
  const { colors } = useTheme()
  const [mnemonicIndexes, setMnemonicIndexes] = useState<number[]>([])
  const [selectedWords, setSelectedWords] = useState<string[]>([])
  const [mnemonic, setMnemonic] = useState<string[]>([])
  const { getMnemonic } = useWallet()
  const { setItem } = useSecureUserStorage()
  const { trackEvent } = useMixpanel()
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
        const mnemonic = await getMnemonic()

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

    KeyValueStorage.setItem(BACKUP_DONE, "true")
    trackEvent("Backup done")
    navigation.navigate("MnemonicComplete")
  }, [navigation, selectedWords, setItem, trackEvent])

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
      <ModalScreen>
        <ScrollView
          alwaysBounceVertical={false}
          contentContainerClassName="flex-grow"
        >
          <Container className="flex-row items-center justify-between">
            {navigationRef.canGoBack() ? (
              <Pressable
                onPress={() => navigationRef.goBack()}
                aria-label="Go back"
                className="p-2.5 -ml-2.5"
              >
                <ArrowLeftSmIcon size={20} color={colors.slate[900]} />
              </Pressable>
            ) : (
              <View className="w-6" />
            )}
            <Text className="text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
              Confirm your recovery phrase
            </Text>
            <View className="w-6" />
          </Container>

          <Container className="flex-grow">
            <Text className="mt-2 font-sans text-sm leading-5 text-center text-slate-500">
              To be sure you wrote down your recovery phrase correctly, please
              select the correct words in the fields below.
            </Text>
            <Animated.View
              className="mt-4 bg-slate-50 rounded-xl p-4 flex-row flex-wrap gap-y-2.5"
              style={{
                transform: [{ translateX: shakeTranslate.current }],
              }}
            >
              {mnemonicIndexes.map((key, index) => {
                const active = selectedWords.length === index

                return (
                  <View key={key} className="flex-row w-1/2 pr-2">
                    <View
                      className={clsx(
                        "rounded-lg border-2 flex-row p-2 flex-1 items-center",
                        active ? "border-green-600" : "border-transparent"
                      )}
                    >
                      <View className="items-center justify-center w-6 h-6 rounded-full bg-slate-200">
                        <Text className="text-slate-900 leading-none text-sm font-sans-medium mt-0.5">
                          {key + 1}
                        </Text>
                      </View>
                      <Text className="ml-2.5 text-slate-900 text-base leading-none font-sans-medium">
                        {selectedWords[index]}
                      </Text>
                    </View>
                  </View>
                )
              })}
            </Animated.View>

            <View className="flex-row flex-wrap justify-center mt-5 gap-x-3 gap-y-2">
              {shuffledMnemonic.map((word) => {
                const disabled = selectedWords.includes(word)

                return (
                  <Pressable
                    key={word}
                    disabled={disabled}
                    onPress={() => handleWordSelect(word)}
                    className={clsx(
                      "rounded-full bg-green-200",
                      disabled && "opacity-40"
                    )}
                  >
                    <Text className="text-green-900 text-base leading-none font-sans-medium py-2 px-3 mt-0.5">
                      {word}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </Container>
        </ScrollView>
      </ModalScreen>
    </SecureScreen>
  )
}

export default Test
