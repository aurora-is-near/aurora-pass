import { TextInput, View, StyleSheet } from "react-native"
import SearchIcon from "../assets/icons/SearchIcon"
import { COLORS, FONTS, SIZES } from "../constants/theme"

const SearchInput = ({
  onChangeText,
  value,
}: {
  onChangeText: (value: string) => void
  value: string
}) => (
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
      placeholderTextColor={COLORS.gray.dark}
      style={styles.searchText}
    />
  </View>
)

export default SearchInput

const styles = StyleSheet.create({
  searchInput: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.spacing.md,
    backgroundColor: COLORS.gray.mid,
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: SIZES.spacing.sm,
  },
  searchText: {
    ...FONTS.md,
    padding: SIZES.spacing.sm,
    lineHeight: 0,
  },
})
