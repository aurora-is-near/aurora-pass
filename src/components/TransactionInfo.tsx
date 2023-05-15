import { Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"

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
      padding: SIZES.lg,
      borderBottomColor: COLORS.gray[100],
      borderBottomWidth: hideBorder ? 0 : 1,
    }}
  >
    <Text
      style={{
        ...FONTS.md,
        fontWeight: FONTWEIGHTS.normal,
        color: COLORS.gray[900],
      }}
    >
      {title}
    </Text>
    <Text style={{ ...FONTS["2xl"], fontWeight: FONTWEIGHTS.normal }}>
      {children}
    </Text>
  </View>
)

export default TransactionInfo
