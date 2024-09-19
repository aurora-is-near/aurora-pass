import { View } from "react-native"
import Animated from "react-native-reanimated"
import usePulseAnimation from "../../hooks/usePulseAnimation"

const TransactionListLoader = () => {
  const animatedStyles = usePulseAnimation(true)

  return (
    <Animated.View
      style={animatedStyles}
      className="w-full max-w-md px-4 mx-auto"
    >
      <View className="py-4 gap-y-3">
        <View className="h-3.5 bg-gray-200 rounded-md w-16" />
        <View className="flex-row items-center gap-2.5 justify-between">
          <View className="flex-row items-center gap-2.5">
            <View className="flex-shrink-0 bg-gray-200 rounded-full size-10" />
            <View className="gap-1.5 items-start">
              <View className="h-3.5 bg-gray-200 rounded-md w-24" />
              <View className="justify-center h-4">
                <View className="h-3.5 bg-gray-200 rounded-md w-16" />
              </View>
            </View>
          </View>
          <View className="gap-1.5 items-end">
            <View className="h-3.5 bg-gray-200 rounded-md w-16" />
            <View className="h-4" />
          </View>
        </View>
        <View className="flex-row items-center gap-2.5 justify-between">
          <View className="flex-row items-center gap-2.5">
            <View className="flex-shrink-0 bg-gray-200 rounded-full size-10" />
            <View className="gap-1.5 items-start">
              <View className="h-3.5 bg-gray-200 rounded-md w-24" />
              <View className="justify-center h-4">
                <View className="h-3.5 bg-gray-200 rounded-md w-16" />
              </View>
            </View>
          </View>
          <View className="gap-1.5 items-end">
            <View className="h-3.5 bg-gray-200 rounded-md w-16" />
            <View className="h-4" />
          </View>
        </View>
        <View className="flex-row items-center gap-2.5 justify-between">
          <View className="flex-row items-center gap-2.5">
            <View className="flex-shrink-0 bg-gray-200 rounded-full size-10" />
            <View className="gap-1.5 items-start">
              <View className="h-3.5 bg-gray-200 rounded-md w-24" />
              <View className="justify-center h-4">
                <View className="h-3.5 bg-gray-200 rounded-md w-16" />
              </View>
            </View>
          </View>
          <View className="gap-1.5 items-end">
            <View className="h-3.5 bg-gray-200 rounded-md w-16" />
            <View className="h-4" />
          </View>
        </View>
      </View>
    </Animated.View>
  )
}

export default TransactionListLoader
