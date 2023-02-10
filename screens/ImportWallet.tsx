import { useState } from "react"
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import useWallet from "../hooks/useWallet"
import { navigate } from "../utils/RootNavigation"
import { Keyboard } from "react-native"

const ImportWallet = () => {
  const { importWallet } = useWallet()
  const [loading, setLoading] = useState(false)
  const [mnemonic, setMnemonic] = useState("")

  const submit = async () => {
    try {
      setLoading(true)
      const cleanedMnemonic = mnemonic.replace(/(\r\n|\r|\n|\s+)/g, " ")

      await importWallet(cleanedMnemonic)

      setLoading(false)
      navigate("Wallet")
    } catch (error) {
      setLoading(false)
      Alert.alert(
        "Import failed",
        "Please make sure you entered the recovery phrase correctly."
      )
    }
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <View style={styles.contentContainer}>
          <Text style={styles.heading}>Import wallet</Text>
          <Text style={styles.paragraph}>Enter wallet recovery phrase</Text>
          <View style={styles.inputContainer}>
            <TextInput
              onChangeText={setMnemonic}
              value={mnemonic}
              style={styles.input}
              multiline={true}
              textAlignVertical="top"
              keyboardType="default"
            />
          </View>
        </View>
        <Button onPress={submit} loading={loading}>
          Import
        </Button>
      </View>
    </TouchableWithoutFeedback>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray.light,
    paddingHorizontal: SIZES.spacing.xl,
    paddingTop: 25,
    paddingBottom: 50,
  },
  contentContainer: {
    width: "100%",
    alignItems: "center",
  },
  heading: {
    ...FONTS["2xl"],
    marginTop: SIZES.spacing.xl,
    marginBottom: SIZES.spacing.md,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
    color: COLORS.gray.text,
    maxWidth: 250,
  },
  inputContainer: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.lg,
    borderWidth: 1,
    borderColor: COLORS.gray.mid,
    height: 200,
    marginTop: SIZES.spacing.xl,
    paddingHorizontal: SIZES.spacing.md,
    paddingVertical: SIZES.spacing.sm,
  },
  input: {
    ...FONTS.md,
    height: "100%",
    width: "100%",
  },
})

export default ImportWallet
