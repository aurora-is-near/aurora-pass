import { setItemAsync } from "expo-secure-store"
import { useEffect, useMemo, useState } from "react"
import { StyleSheet, TouchableOpacity, View } from "react-native"
import Spacer from "../../components/Spacer"
import Text from "../../components/Text"
import useWalletConnect from "../../hooks/useWalletConnect"
import { navigate } from "../../utils/RootNavigation"

const Test = () => {
  const [mnemonicIndexes, setMnemonicIndexes] = useState<number[]>([])
  const [selectedWords, setSelectedWords] = useState<string[]>([])
  const { wallet } = useWalletConnect()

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
      await setItemAsync("mnemonicBackupDone", "true")
      navigate("MnemonicComplete")
    })()
  }, [selectedWords])

  if (!wallet) return null

  const shuffledMnemonic = useMemo(
    () => wallet.mnemonic.split(" ").sort(() => Math.random() - 0.5),
    [wallet]
  )

  const handleWordSelect = (word: string) => {
    if (selectedWords.length >= 4) return

    const correctWordIndex = mnemonicIndexes[selectedWords.length]

    if (wallet.mnemonic.split(" ")[correctWordIndex] === word) {
      setSelectedWords((prev) => [...prev, word])
    } else {
      regenerateTest()
    }
  }

  return (
    <View style={styles.container}>
      <Spacer />
      <Text size="xl" weight="700">
        Confirm your recovery phrase
      </Text>
      <Spacer />
      <Text align="center" color="secondary">
        To be sure you wrote down your recovery phrase correctly, please select
        the correct words in the fields below.
      </Text>
      <Spacer />
      <View
        style={{
          backgroundColor: "#E5E7EB",
          width: "100%",
          flexDirection: "row",
          flexWrap: "wrap",
          paddingHorizontal: 15,
          paddingBottom: 5,
          paddingTop: 15,
          borderRadius: 15,
        }}
      >
        {mnemonicIndexes.map((key, index) => {
          const active = selectedWords.length === index

          return (
            <View
              key={key}
              style={{
                width: "50%",
                marginBottom: 10,
                flexDirection: "row",
              }}
            >
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  padding: 5,
                  borderWidth: 2,
                  borderRadius: 8,
                  borderColor: active ? "#06B6D4" : "transparent",
                }}
              >
                <Text
                  style={{
                    width: 25,
                  }}
                  color="secondary"
                >
                  {key + 1}
                </Text>
                <Text>{selectedWords[index]}</Text>
              </View>
              <View
                style={{
                  width: 25,
                }}
              />
            </View>
          )
        })}
      </View>
      <Spacer />
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {shuffledMnemonic.map((word) => (
          <TouchableOpacity
            style={{
              borderRadius: 9999,
              backgroundColor: "#06B6D4",
              paddingHorizontal: 15,
              paddingVertical: 10,
              marginTop: 8,
              marginLeft: 8,
            }}
            onPress={() => handleWordSelect(word)}
          >
            <Text color="reversed">{word}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Spacer />
    </View>
  )
}

export default Test

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    padding: 10,
  },
})
