import {
  StyleSheet,
  Text,
  TextInput as RnTextInput,
  TextInputProps as RnTextInputProps,
  Pressable,
  View,
} from "react-native"
import { Dispatch, SetStateAction, useRef } from "react"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ErrorText from "./ErrorText"

type TextInputProps = RnTextInputProps & {
  label: string
  setValue: Dispatch<SetStateAction<string>>
  errorMessage?: string
}

const TextInput = ({
  label,
  value,
  setValue,
  errorMessage,
  ...restProps
}: TextInputProps) => {
  const inputRef = useRef<RnTextInput>(null)
  const focusInput = () => inputRef.current && inputRef.current.focus()

  return (
    <View style={styles.container}>
      <Pressable onPress={focusInput} style={styles.inputContainer}>
        <Text style={styles.inputLabel}>{label}</Text>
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
  inputContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    width: "100%",
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES.md,
    paddingBottom: SIZES.lg,
    marginTop: SIZES.lg,
    marginBottom: SIZES.sm,
  },
  inputLabel: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[900],
    marginBottom: SIZES.xs,
  },
  input: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  errorTextContainer: {
    paddingHorizontal: SIZES.lg,
  },
})
