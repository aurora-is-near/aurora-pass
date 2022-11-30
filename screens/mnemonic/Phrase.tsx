import { StyleSheet, TouchableOpacity, View } from "react-native"
import Checkbox from "expo-checkbox"
import Button from "../../components/Button"
import Spacer from "../../components/Spacer"
import Text from "../../components/Text"
import { navigate } from "../../utils/RootNavigation"
import { useState } from "react"
import useWallet from "../../hooks/useWallet"

const MnemonicPhrase = ({
  children,
  number,
}: {
  children: string
  number: number
}) => (
  <View
    style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 4 }}
  >
    <Text
      color="secondary"
      style={{
        width: 25,
      }}
    >
      {number}
    </Text>
    <Text size="lg">{children}</Text>
  </View>
)

const Phrase = () => {
  const { wallet } = useWallet()
  const [checked, setChecked] = useState(false)

  const toggleCheckbox = () => setChecked((prev) => !prev)

  if (!wallet) return null

  const mnemonic = wallet.mnemonic.split(" ")

  return (
    <View style={styles.container}>
      <Text size="xl" weight="700" style={{ marginBottom: 5 }}>
        Your recovery phrase
      </Text>
      <Text align="center" color="secondary">
        Write down your recovery phrase in the correct order and store it in a
        safe place.
      </Text>
      <View
        style={{
          width: "100%",
          backgroundColor: "#013F2D",
          borderRadius: 26,
          padding: 20,
          marginTop: 38,
          flexDirection: "row",
        }}
      >
        <View
          style={{
            width: "50%",
          }}
        >
          {mnemonic.slice(0, 6).map((word: string, index) => (
            <MnemonicPhrase key={word} number={index + 1}>
              {word}
            </MnemonicPhrase>
          ))}
        </View>
        <View
          style={{
            width: "50%",
          }}
        >
          {mnemonic.slice(6, 12).map((word: string, index) => (
            <MnemonicPhrase key={word} number={index + 7}>
              {word}
            </MnemonicPhrase>
          ))}
        </View>
      </View>
      <Spacer />
      <Spacer />
      <View
        style={{
          flexDirection: "row",
        }}
      >
        <Checkbox value={checked} onValueChange={toggleCheckbox} />
        <TouchableOpacity
          style={{
            flex: 1,
            marginLeft: 10,
          }}
          onPress={toggleCheckbox}
          activeOpacity={1}
        >
          <Text color="secondary">
            I understand that if I lose my recovery phrase, I will lose access
            to my funds
          </Text>
        </TouchableOpacity>
      </View>
      <Spacer />
      <Button disabled={!checked} onPress={() => navigate("MnemonicTest")}>
        Continue
      </Button>
    </View>
  )
}

export default Phrase

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    padding: 20,
  },
})
