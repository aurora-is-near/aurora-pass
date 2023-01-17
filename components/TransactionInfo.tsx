import { Text, View } from "react-native"
import { COLORS, FONTS } from "../constants/theme"

const TransactionInfo = ({
  title,
  hideBorder,
  children,
}: {
  title: string
  hideBorder?: boolean
  children: string
}) => (
  <View
    style={{
      padding: 18,
      borderBottomColor: COLORS.gray.light,
      borderBottomWidth: hideBorder ? 0 : 1,
    }}
  >
    <Text
      style={{
        ...FONTS.md,
        color: COLORS.gray.dark,
      }}
    >
      {title}
    </Text>
    <Text
      style={{
        ...FONTS["2xl"],
      }}
    >
      {children}
    </Text>
  </View>
)

export default TransactionInfo
