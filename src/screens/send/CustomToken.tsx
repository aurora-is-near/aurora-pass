import { useRef, useState } from "react"
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
} from "react-native"
import { utils } from "ethers"
import * as Clipboard from "expo-clipboard"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import Button from "../../components/Button"
import { logger } from "../../logger"
import { toError } from "../../utils/errors"
import { useAnalytics } from "../../hooks/useAnalytics"

const ADD_TOKEN_TEXT = "Add token"

const CustomToken = () => {
  const [address, setAddress] = useState("")
  const inputRef = useRef<TextInput>(null)
  const focusInput = () => inputRef.current && inputRef.current.focus()
  const analytics = useAnalytics()

  const pasteAddress = async () => {
    try {
      const pastedAddress = await Clipboard.getStringAsync()

      if (!utils.isAddress(pastedAddress)) {
        throw "Invalid address."
      }

      setAddress(pastedAddress)
    } catch (error) {
      logger.log(toError(error).message)
      Alert.alert("Invalid address")
    }
  }

  const addToken = async () => {
    analytics.logEvent("button_click", { click_text: ADD_TOKEN_TEXT })
    logger.log("add token")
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
            multiline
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
          style={{ marginBottom: SIZES["4xl"] }}
          onPress={addToken}
        >
          {ADD_TOKEN_TEXT}
        </Button>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  )
}

export default CustomToken

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingTop: 25,
  },
  input: {
    ...FONTS.lg,
    color: COLORS.black,
    fontWeight: FONTWEIGHTS.normal,
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    marginBottom: SIZES.xl,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    position: "relative",
    width: "100%",
  },
  inputLabel: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
  },
  pasteButton: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    position: "absolute",
    right: SIZES.sm,
    top: SIZES.sm,
  },
  pasteButtonText: {
    ...FONTS.md,
    color: COLORS.auroraDark,
    fontWeight: FONTWEIGHTS.normal,
  },
})
