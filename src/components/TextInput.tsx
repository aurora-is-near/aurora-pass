import { useRef } from "react"
import {
  Pressable,
  TextInput as RnTextInput,
  TextInputProps as RnTextInputProps,
  Text,
  type TextInputInstance,
  View,
} from "react-native"
import clsx from "clsx"

type TextInputProps = RnTextInputProps & {
  label?: string
  className?: string
  error?: string
}

const TextInput = ({ label, className, error, ...rest }: TextInputProps) => {
  const inputRef = useRef<TextInputInstance>(null)
  const focusInput = () => inputRef.current?.focus()

  return (
    <View className="w-full">
      <View
        className={clsx(
          "w-full bg-white border border-slate-300 rounded-lg shadow-light",
          className
        )}
        style={{
          elevation: 10,
        }}
      >
        <Pressable onPress={focusInput} className="flex-grow p-3">
          {label && (
            <Text className="mb-1 font-sans text-xs leading-none text-slate-500">
              {label}
            </Text>
          )}
          <RnTextInput
            ref={inputRef}
            className="flex-grow font-sans text-base leading-5 text-slate-900"
            {...rest}
          />
        </Pressable>
      </View>
      {error && (
        <Text className="mt-2.5 text-sm leading-none text-rose-600 font-sans-medium">
          {error}
        </Text>
      )}
    </View>
  )
}

export default TextInput
