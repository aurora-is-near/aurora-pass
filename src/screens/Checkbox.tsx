import { Dispatch, SetStateAction } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import ExpoCheckbox from "expo-checkbox"
import { FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"

type CheckboxProps = {
  text: string
  checked: boolean
  setChecked: Dispatch<SetStateAction<boolean>>
}

const CHECKBOX_SIZE = 20

const Checkbox = ({ text, checked, setChecked }: CheckboxProps) => {
  const toggleCheckbox = () => setChecked((prev) => !prev)

  return (
    <View style={styles.container}>
      <ExpoCheckbox
        style={styles.checkbox}
        value={checked}
        onValueChange={toggleCheckbox}
      />
      <Pressable style={styles.textButton} onPress={toggleCheckbox}>
        <Text style={styles.text}>{text}</Text>
      </Pressable>
    </View>
  )
}

export default Checkbox

const styles = StyleSheet.create({
  checkbox: {
    height: CHECKBOX_SIZE,
    marginTop: FONTS.lg.lineHeight - CHECKBOX_SIZE,
    width: CHECKBOX_SIZE,
  },
  container: {
    flexDirection: "row",
    marginTop: SIZES.md,
  },
  text: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
  },
  textButton: {
    flex: 1,
    marginLeft: 10,
  },
})
