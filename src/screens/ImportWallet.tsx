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
import { Keyboard } from "react-native"
import { useAlertModal } from "../providers/AlertModalProvider"

const ImportWallet = () => {
  const { importWallet } = useWallet()
  const [loading, setLoading] = useState(false)
  const [mnemonic, setMnemonic] = useState("")
  const { showAlertModal } = useAlertModal()

  const submit = async () => {
    setLoading(true)

    const cleanedMnemonic = mnemonic.replace(/(\r\n|\r|\n|\s+)/g, " ")

    try {
      await importWallet(cleanedMnemonic)
    } catch (error) {
      showAlertModal(
        "Import failed",
        "Please make sure you entered the recovery phrase correctly."
      )
    }

    setLoading(false)
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <View style={styles.contentContainer}>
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
        <Button onPress={submit} disabled={loading} loading={loading}>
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
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: SIZES.xl,
    paddingTop: 25,
    paddingBottom: SIZES["4xl"],
  },
  contentContainer: {
    width: "100%",
    alignItems: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
    color: COLORS.gray[900],
    maxWidth: 250,
  },
  inputContainer: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    borderWidth: 1,
    borderColor: COLORS.gray[300],
    height: 200,
    marginTop: SIZES.xl,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
  },
  input: {
    ...FONTS.md,
    height: "100%",
    width: "100%",
  },
})

export default ImportWallet
