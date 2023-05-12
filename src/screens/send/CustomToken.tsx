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
import { logger } from "../../logger"
import { toError } from "../../utils/errors"
import { useAnalytics } from "../../hooks/useAnalytics"

const ADD_TOKEN_TEXT = 'Add token';

const CustomToken = () => {
  const [address, setAddress] = useState("")
  const inputRef = useRef<TextInput>(null)
  const focusInput = () => inputRef.current && inputRef.current.focus()
  const analytics = useAnalytics()

  const pasteAddress = async () => {
    try {
      const pastedAddress = await Clipboard.getStringAsync()
      if (!utils.isAddress(pastedAddress)) throw "Invalid address."
      setAddress(pastedAddress)
    } catch (error) {
      logger.log(toError(error).message)
      Alert.alert("Invalid address")
    }
  }

  const addToken = async () => {
    analytics.logEvent('button_click', { click_text: ADD_TOKEN_TEXT })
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
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray[400],
    paddingHorizontal: SIZES.xl,
    paddingTop: 25,
  },
  inputContainer: {
    position: "relative",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    width: "100%",
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    marginBottom: SIZES.xl,
  },
  inputLabel: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[600],
    marginBottom: SIZES.xs,
  },
  input: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  pasteButton: {
    position: "absolute",
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
    top: SIZES.sm,
    right: SIZES.sm,
  },
  pasteButtonText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.auroraDark,
  },
})
