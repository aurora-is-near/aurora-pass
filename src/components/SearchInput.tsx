import { useRef } from "react"
import {
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
  View,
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
    alignItems: "center",
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.sm,
    flexDirection: "row",
    marginTop: SIZES.md,
    paddingHorizontal: SIZES.sm,
  },
  searchText: {
    ...FONTS.md,
    lineHeight: FONTS.md.fontSize,
    padding: SIZES.sm,
  },
})
