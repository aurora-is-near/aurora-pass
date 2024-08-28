import { Dispatch, SetStateAction } from "react"
import { Pressable, Text, View } from "react-native"
import ExpoCheckbox from "expo-checkbox"
import { cssInterop } from "nativewind"

type CheckboxProps = {
  text: string
  checked: boolean
  setChecked: Dispatch<SetStateAction<boolean>>
}

cssInterop(ExpoCheckbox, {
  className: {
    target: "style",
  },
})

const Checkbox = ({ text, checked, setChecked }: CheckboxProps) => {
  const toggleCheckbox = () => setChecked((prev) => !prev)

  return (
    <View className="flex-row">
      <ExpoCheckbox
        className="w-5 h-5 border rounded"
        value={checked}
        onValueChange={toggleCheckbox}
      />
      <Pressable className="ml-2.5" onPress={toggleCheckbox}>
        <Text className="text-sm leading-5 font-sans-medium">{text}</Text>
      </Pressable>
    </View>
  )
}

export default Checkbox
