import { Pressable, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { BottomTabBarProps } from "@react-navigation/bottom-tabs"
import clsx from "clsx"
import ConnectIcon from "../icons/ConnectIcon"
import { COLORS } from "../constants/theme"

const TabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  return (
    <SafeAreaView edges={["bottom", "left", "right"]} className="bg-white">
      <View className="flex-row px-2 bg-white border-t border-slate-200">
        {state.routes.map((tab, index) => {
          if (tab.name === "WalletConnect") {
            return (
              <Pressable
                key={tab.name}
                className="items-center justify-center flex-1"
                accessibilityLabel="Open WalletConnect"
                onPress={() =>
                  navigation.navigate("Connection", { screen: "WalletConnect" })
                }
              >
                <View className="items-center justify-center h-12 bg-green-400 rounded-[10] border-2 border-green-500 w-14">
                  <ConnectIcon
                    height={28}
                    width={28}
                    color={COLORS.green[900]}
                  />
                </View>
              </Pressable>
            )
          }

          const { options } = descriptors[tab.key]

          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : tab.name

          const isFocused = state.index === index

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: tab.key,
              canPreventDefault: true,
            })

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(tab.name)
            }
          }

          const onLongPress = () => {
            navigation.emit({
              type: "tabLongPress",
              target: tab.key,
            })
          }

          const Icon = options.tabBarIcon

          return (
            <Pressable
              key={tab.name}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              className="items-center justify-center flex-1 h-16"
            >
              {Icon && (
                <Icon
                  size={20}
                  color={isFocused ? COLORS.green[900] : COLORS.slate[400]}
                  focused={isFocused}
                />
              )}
              <Text
                className={clsx(
                  "mt-1 font-sans-medium text-xs leading-3",
                  isFocused ? "text-green-900" : "text-slate-400"
                )}
              >
                {label as string}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </SafeAreaView>
  )
}

export default TabBar
