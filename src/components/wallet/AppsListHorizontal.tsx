import { Pressable, ScrollView, Text, View } from "react-native"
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

const AppsListHorizontal = ({
  items,
  numberOfPlaceholderItems = 5,
}: AppsListProps) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    className="mt-1.5 -mx-4 pl-4"
    contentContainerClassName="gap-x-2.5"
  >
    {items
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((item) => (
        <Pressable
          key={item.key}
          onPress={item.onPress}
          className="items-center w-16"
        >
          <Icon
            className="w-16 h-16 border border-slate-200 rounded-2xl"
            bgClassName="bg-gray-50"
            url={item.icon}
            iconSize={50}
          />
          <Text
            className="mt-2 text-xs leading-[1.1] text-center text-slate-500 font-sans-medium"
            numberOfLines={2}
          >
            {item.name}
          </Text>
          {item.label && (
            <Text className="mt-1 text-xs leading-none text-center text-rose-500 font-sans-medium">
              {item.label}
            </Text>
          )}
        </Pressable>
      ))}
    {numberOfPlaceholderItems &&
      numberOfPlaceholderItems > items.length &&
      Array(numberOfPlaceholderItems - items.length)
        .fill(null)
        .map((_, i) => <PairingPlaceholder key={i} />)}
    <View className="w-5" />
  </ScrollView>
)

export default AppsListHorizontal
