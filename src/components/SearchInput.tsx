import { useRef } from "react"
import { TextInput, TouchableWithoutFeedback, View } from "react-native"
import clsx from "clsx"
import SearchIcon from "../icons/SearchIcon"
import { COLORS } from "../constants/theme"

const SearchInput = ({
  onChangeText,
  value,
  placeholder = "Search",
  className,
}: {
  onChangeText: (value: string) => void
  value: string
  placeholder?: string
  className?: string
}) => {
  const inputRef = useRef<TextInput>(null)
  const focusInput = () => inputRef.current?.focus()

  return (
    <TouchableWithoutFeedback onPress={focusInput} accessible={false}>
      <View
        className={clsx(
          "flex-row items-center justify-start px-2.5 rounded-full bg-slate-100 h-9 gap-x-2.5",
          className
        )}
      >
        <SearchIcon
          color={COLORS.slate[500]}
          style={{
            height: 20,
            width: 20,
          }}
        />
        <TextInput
          onChangeText={onChangeText}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={COLORS.slate[500]}
          className="text-sm leading-4 text-slate-800"
          ref={inputRef}
        />
      </View>
    </TouchableWithoutFeedback>
  )
}

export default SearchInput
