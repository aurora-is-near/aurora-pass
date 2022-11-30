import { setItemAsync } from "expo-secure-store"
import { useEffect, useMemo, useState } from "react"
import { StyleSheet, TouchableOpacity, View } from "react-native"
import Spacer from "../../components/Spacer"
import Text from "../../components/Text"
import useWallet from "../../hooks/useWallet"
import { navigate } from "../../utils/RootNavigation"
import { LinearGradient } from "expo-linear-gradient"

const Test = () => {
  const { wallet } = useWallet()
  const [mnemonicIndexes, setMnemonicIndexes] = useState<number[]>([])
  const [selectedWords, setSelectedWords] = useState<string[]>([])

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
      <Text size="xl" weight="700" style={{ marginBottom: 5 }}>
        Confirm your recovery phrase
      </Text>
      <Text align="center" color="secondary">
        To be sure you wrote down your recovery phrase correctly, please select
        the correct words in the fields below.
      </Text>
      <View
        style={{
          width: "100%",
          backgroundColor: "#013F2D",
          borderRadius: 26,
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 5,
          marginTop: 38,
          flexDirection: "row",
          flexWrap: "wrap",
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
                  borderColor: active ? "#039C6F" : "transparent",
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
        {shuffledMnemonic.map((word) => {
          const disabled = selectedWords.includes(word)

          return (
            <TouchableOpacity
              key={word}
              style={{
                borderRadius: 9999,
                overflow: "hidden",
                marginTop: 8,
                marginLeft: 8,
                position: "relative",
                opacity: disabled ? 0.5 : 1,
              }}
              onPress={() => handleWordSelect(word)}
              disabled={disabled}
            >
              <LinearGradient
                colors={["#78D64B", "#FDFC47"]}
                start={{
                  x: 1,
                  y: 0.5,
                }}
                end={{
                  x: 0.3,
                  y: 0.2,
                }}
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                }}
              />
              <View
                style={{
                  paddingHorizontal: 15,
                  paddingVertical: 10,
                }}
              >
                <Text color="reversed">{word}</Text>
              </View>
            </TouchableOpacity>
          )
        })}
      </View>
      <Spacer />
    </View>
  )
}

export default Test

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    padding: 20,
  },
})
