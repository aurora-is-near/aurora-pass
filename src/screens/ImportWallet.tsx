import { useState } from "react"
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import useWallet from "../hooks/useWallet"
import { useAlertModal } from "../providers/AlertModalProvider"
import { navigate } from "../utils/RootNavigation"
import ButtonNew from "../components/ButtonNew"

const ImportWallet = () => {
  const { importWallet } = useWallet()
  const [loading, setLoading] = useState(false)
  const [mnemonic, setMnemonic] = useState("")
  const { showAlertModal } = useAlertModal()

  const submit = async () => {
    setLoading(true)

    const cleanedMnemonic = mnemonic.replace(/(\r\n|\r|\n|\s+)/g, " ").trim()

    await new Promise((r) => {
      setTimeout(r, 100)
    })

    try {
      await importWallet(cleanedMnemonic)
      navigate("HomeTabs")
    } catch (error) {
      showAlertModal({
        title: "Import failed",
        message: "Please make sure you entered the recovery phrase correctly.",
      })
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
              multiline
              textAlignVertical="top"
              keyboardType="default"
            />
          </View>
        </View>
        <ButtonNew
          onPress={submit}
          disabled={loading}
          loading={loading}
          className="w-full"
        >
          Import
        </ButtonNew>
      </View>
    </TouchableWithoutFeedback>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: SIZES["4xl"],
    paddingHorizontal: SIZES.xl,
    paddingTop: 25,
  },
  contentContainer: {
    alignItems: "center",
    width: "100%",
  },
  input: {
    ...FONTS.md,
    height: "100%",
    width: "100%",
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.gray[300],
    borderRadius: SIZES.lg,
    borderWidth: 1,
    height: 200,
    marginTop: SIZES.xl,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    width: "100%",
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    maxWidth: 250,
    textAlign: "center",
  },
})

export default ImportWallet
