import { useRef } from "react"
import {
  Pressable,
  TextInput as RnTextInput,
  TextInputProps as RnTextInputProps,
  Text,
  TextInput,
  View,
} from "react-native"
import clsx from "clsx"

type TextInputProps = RnTextInputProps & {
  label?: string
  className?: string
  error?: string
}

const TextInputNew = ({ label, className, error, ...rest }: TextInputProps) => {
  const inputRef = useRef<RnTextInput>(null)
  const focusInput = () => inputRef.current?.focus()

  return (
    <View className="w-full">
      <View
        className={clsx(
          "w-full bg-white border border-slate-300 rounded-lg shadow-light",
          className
        )}
      >
        <Pressable onPress={focusInput} className="p-3">
          {label && <Text className="text-xs leading-none mb-1">{label}</Text>}
          <TextInput
            ref={inputRef}
            className="text-base font-sans text-slate-900 leading-5"
            {...rest}
          />
        </Pressable>
      </View>
      {error && (
        <Text className="text-sm font-sans-medium leading-none text-red-500 mt-4">
          {error}
        </Text>
      )}
    </View>
  )
}

export default TextInputNew
