import { Pressable, ScrollView, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import PairingPlaceholder from "../PairingPlaceholder"
import Icon from "../Icon"

type AppsListProps = {
  items: {
    key: string | number
    name?: string
    icon?: string
    label?: string
    order?: number | null
    onPress: () => void
  }[]
  numberOfPlaceholderItems?: number
}

export const AppsList = ({
  items,
  numberOfPlaceholderItems = 4,
}: AppsListProps) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={{
      marginTop: SIZES.lg,
      marginHorizontal: -SIZES.lg,
      paddingLeft: SIZES.lg,
    }}
  >
    {items
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((item) => (
        <Pressable
          onPress={item.onPress}
          key={item.key}
          style={{
            alignItems: "center",
            marginRight: 10,
            width: 80,
          }}
        >
          <Icon
            style={{
              height: 80,
              width: "100%",
              borderRadius: SIZES.xl,
            }}
            url={item.icon}
            iconSize={50}
          />
          <Text
            style={{
              ...FONTS.sm,
              fontWeight: FONTWEIGHTS.medium,
              marginTop: 5,
              textAlign: "center",
            }}
            numberOfLines={2}
          >
            {item.name}
          </Text>
          <Text
            style={{
              ...FONTS.sm,
              fontWeight: FONTWEIGHTS.medium,
              color: COLORS.red[400],
              opacity: item.label ? 0 : 1,
            }}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    {numberOfPlaceholderItems &&
      numberOfPlaceholderItems > items.length &&
      Array(numberOfPlaceholderItems - items.length)
        .fill(null)
        .map((_, i) => <PairingPlaceholder key={i} />)}
    <View
      style={{
        width: 20,
      }}
    />
  </ScrollView>
)

export default AppsList
