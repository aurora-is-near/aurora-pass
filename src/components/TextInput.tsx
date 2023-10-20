import {
  Pressable,
  TextInput as RnTextInput,
  TextInputProps as RnTextInputProps,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { Dispatch, SetStateAction, useRef } from "react"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ErrorText from "./ErrorText"

type TextInputProps = RnTextInputProps & {
  label?: string
  setValue: Dispatch<SetStateAction<string>>
  errorMessage?: string
}

const TextInput = ({
  label,
  value,
  setValue,
  errorMessage,
  style,
  ...restProps
}: TextInputProps) => {
  const inputRef = useRef<RnTextInput>(null)
  const focusInput = () => inputRef.current?.focus()

  return (
    <View style={[styles.container, style]}>
      <Pressable onPress={focusInput} style={styles.inputContainer}>
        {label && <Text style={styles.inputLabel}>{label}</Text>}
        <RnTextInput
          {...restProps}
          onChangeText={setValue}
          value={value}
          style={styles.input}
          ref={inputRef}
        />
      </Pressable>
      <View style={styles.errorTextContainer}>
        {/* Maintain whitespace with a non-breaking space if no error message. */}
        <ErrorText>{errorMessage ?? "\u00A0"}</ErrorText>
      </View>
    </View>
  )
}

export default TextInput

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  errorTextContainer: {
    paddingHorizontal: SIZES.lg,
  },
  input: {
    ...FONTS.lg,
    color: COLORS.black,
    fontWeight: FONTWEIGHTS.normal,
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    marginBottom: SIZES.sm,
    marginTop: SIZES.md,
    paddingBottom: SIZES.lg,
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES.md,
    width: "100%",
  },
  inputLabel: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
  },
})
