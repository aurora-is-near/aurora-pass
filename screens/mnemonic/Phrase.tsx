import { StyleSheet, TouchableOpacity, View } from "react-native"
import Checkbox from "expo-checkbox"
import Button from "../../components/Button"
import Spacer from "../../components/Spacer"
import Text from "../../components/Text"
import useWalletConnect from "../../hooks/useWalletConnect"
import { navigate } from "../../utils/RootNavigation"
import { useState } from "react"

const MnemonicPhrase = ({
  children,
  number,
}: {
  children: string
  number: number
}) => (
  <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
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
  const { wallet } = useWalletConnect()
  const [checked, setChecked] = useState(false)

  const toggleCheckbox = () => setChecked((prev) => !prev)

  if (!wallet) return null

  const mnemonic = wallet.mnemonic.split(" ")

  return (
    <View style={styles.container}>
      <Spacer />
      <Text size="xl" weight="700">
        Your recovery phrase
      </Text>
      <Spacer />
      <Text align="center" color="secondary">
        Write down your recovery phrase in the correct order and store it in a
        safe place.
      </Text>
      <Spacer />
      <View
        style={{
          backgroundColor: "#E5E7EB",
          width: "100%",
          flexDirection: "row",
          paddingHorizontal: 15,
          paddingVertical: 10,
          borderRadius: 15,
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
    backgroundColor: "#fff",
    alignItems: "center",
    padding: 10,
  },
})
