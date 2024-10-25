import { useRef } from "react"
import { Pressable, TextInput, View } from "react-native"
import clsx from "clsx"
import SearchIcon from "../icons/SearchIcon"
import useTheme from "../hooks/useTheme"
import XIconSm from "../icons/XIconSm"

const SearchInput = ({
  onChange,
  value,
  placeholder = "Search",
  className,
}: {
  onChange: (value: string) => void
  value: string
  placeholder?: string
  className?: string
}) => {
  const theme = useTheme()
  const inputRef = useRef<TextInput>(null)
  const focusInput = () => inputRef.current?.focus()

  return (
    <Pressable onPress={focusInput} accessible={false}>
      <View
        className={clsx(
          "flex-row items-center justify-start px-2.5 rounded-full bg-slate-200 h-9 gap-x-2.5",
          className
        )}
      >
        <SearchIcon
          color={theme.colors.slate[500]}
          style={{
            height: 20,
            width: 20,
          }}
        />
        <TextInput
          onChangeText={onChange}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.slate[500]}
          className="flex-1 font-sans text-sm leading-4 text-slate-900"
          ref={inputRef}
        />
        {value && (
          <Pressable
            onPress={() => onChange("")}
            className="items-center justify-center p-2 -m-2"
          >
            <XIconSm
              color={theme.colors.slate[900]}
              style={{
                height: 20,
                width: 20,
              }}
            />
          </Pressable>
        )}
      </View>
    </Pressable>
  )
}

export default SearchInput
