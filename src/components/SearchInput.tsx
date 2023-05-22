import { useRef } from "react"
import {
  TextInput,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native"
import SearchIcon from "../icons/SearchIcon"
import { COLORS, FONTS, SIZES } from "../constants/theme"

const SearchInput = ({
  onChangeText,
  value,
}: {
  onChangeText: (value: string) => void
  value: string
}) => {
  const inputRef = useRef<TextInput>(null)
  const focusInput = () => inputRef.current && inputRef.current.focus()

  return (
    <TouchableWithoutFeedback onPress={focusInput} accessible={false}>
      <View style={styles.searchInput}>
        <SearchIcon
          color={COLORS.black}
          style={{
            height: 14,
            width: 14,
          }}
        />
        <TextInput
          onChangeText={onChangeText}
          value={value}
          placeholder="Search..."
          placeholderTextColor={COLORS.gray[900]}
          style={styles.searchText}
          ref={inputRef}
        />
      </View>
    </TouchableWithoutFeedback>
  )
}

export default SearchInput

const styles = StyleSheet.create({
  searchInput: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.md,
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.sm,
    paddingHorizontal: SIZES.sm,
  },
  searchText: {
    ...FONTS.md,
    padding: SIZES.sm,
    lineHeight: FONTS.md.fontSize,
  },
})
