import { useRef, useState } from "react"
import {
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  Alert,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { utils } from "ethers"
import * as Clipboard from "expo-clipboard"
import Button from "../../components/Button"

const CustomToken = () => {
  const [address, setAddress] = useState("")
  const inputRef = useRef<TextInput>(null)
  const focusInput = () => inputRef.current && inputRef.current.focus()

  const pasteAddress = async () => {
    try {
      const pastedAddress = await Clipboard.getStringAsync()
      if (!utils.isAddress(pastedAddress)) throw "Invalid address."
      setAddress(pastedAddress)
    } catch (error) {
      console.log(error)
      Alert.alert("Invalid address")
    }
  }

  const addToken = async () => {
    console.log("add token")
  }

  const keyboardVerticalOffset = Platform.OS === "ios" ? 100 : 0

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior="padding"
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <Pressable onPress={focusInput} style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Token address</Text>
          <TextInput
            multiline={true}
            autoCapitalize="none"
            onChangeText={setAddress}
            value={address}
            style={styles.input}
            ref={inputRef}
          />
          <Pressable style={styles.pasteButton} onPress={pasteAddress}>
            <Text style={styles.pasteButtonText}>Paste</Text>
          </Pressable>
        </Pressable>

        <Button
          disabled={!address}
          style={{ marginBottom: 50 }}
          onPress={addToken}
        >
          Add token
        </Button>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  )
}

export default CustomToken

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray.light,
    paddingHorizontal: SIZES.spacing.xl,
    paddingTop: 25,
  },
  inputContainer: {
    position: "relative",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.lg,
    width: "100%",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: SIZES.spacing.lg,
    marginBottom: SIZES.spacing.xl,
  },
  inputLabel: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray.dark,
    marginBottom: SIZES.spacing.xs,
  },
  input: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  pasteButton: {
    position: "absolute",
    paddingVertical: SIZES.spacing.sm,
    paddingHorizontal: SIZES.spacing.md,
    top: SIZES.spacing.sm,
    right: SIZES.spacing.sm,
  },
  pasteButtonText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.green.auroraDark,
  },
})
